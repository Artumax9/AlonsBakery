import math
from datetime import datetime, timezone

from app.core.exceptions import (
    ConfigurationError,
    ForbiddenError,
    InvalidOrderError,
    OrderNotFoundError,
    ProductNotFoundError,
    ProductUnavailableError,
)
from app.repositories.base import OrderItemRecord, OrderRecord, OrderRepository, ProductRepository
from app.schemas.common import (
    TERMINAL_ORDER_STATUSES,
    CurrencyCode,
    OrderStatus,
    PaginatedResponse,
)
from app.schemas.order import OrderCreate, OrderItemSchema, OrderResponse
from app.services.product_service import cents_to_decimal
from app.services.whatsapp_service import WhatsAppService

MAX_ITEM_QUANTITY = 30


class OrderService:
    """Business logic for authoritative order creation, pricing, lookup, and status updates."""

    def __init__(
        self,
        product_repo: ProductRepository,
        order_repo: OrderRepository,
        whatsapp_service: WhatsAppService,
    ) -> None:
        self._product_repo = product_repo
        self._order_repo = order_repo
        self._whatsapp_service = whatsapp_service

    def create_order(
        self,
        payload: OrderCreate,
        *,
        user_id: str | None = None,
    ) -> OrderResponse:
        merged_quantities: dict[str, int] = {}
        for item in payload.items:
            merged_quantities[item.product_id] = (
                merged_quantities.get(item.product_id, 0) + item.quantity
            )

        item_records: list[OrderItemRecord] = []
        item_schemas: list[OrderItemSchema] = []
        subtotal_cents = 0

        for product_id, quantity in merged_quantities.items():
            if quantity > MAX_ITEM_QUANTITY:
                raise InvalidOrderError(
                    f"La cantidad máxima por producto es {MAX_ITEM_QUANTITY}: {product_id}"
                )

            product = self._product_repo.get_by_id(product_id, include_deleted=False)
            if product is None:
                raise ProductNotFoundError(f"Producto no encontrado: {product_id}")
            if not product.is_available:
                raise ProductUnavailableError(
                    f"El producto no está disponible en este momento: {product.name}"
                )

            line_total_cents = product.price_cents * quantity
            subtotal_cents += line_total_cents

            item_records.append(
                OrderItemRecord(
                    product_id=product.id,
                    product_name=product.name,
                    unit_price_cents=product.price_cents,
                    quantity=quantity,
                    line_total_cents=line_total_cents,
                )
            )
            item_schemas.append(
                OrderItemSchema(
                    product_id=product.id,
                    product_name=product.name,
                    unit_price=cents_to_decimal(product.price_cents),
                    quantity=quantity,
                    line_total=cents_to_decimal(line_total_cents),
                )
            )

        now_utc = datetime.now(timezone.utc)
        order_id = self._order_repo.next_order_id(now_utc.date())
        currency = CurrencyCode.ARS
        total_decimal = cents_to_decimal(subtotal_cents)

        whatsapp_message, whatsapp_url = self._whatsapp_service.build_order_handoff(
            order_id=order_id,
            customer_name=payload.customer_name,
            customer_phone=payload.customer_phone,
            notes=payload.notes,
            items=item_schemas,
            total=total_decimal,
            currency=currency,
        )

        record = OrderRecord(
            order_id=order_id,
            user_id=user_id,
            status=OrderStatus.PENDING_WHATSAPP.value,
            customer_name=payload.customer_name,
            customer_phone=payload.customer_phone,
            notes=payload.notes,
            currency=currency.value,
            subtotal_cents=subtotal_cents,
            total_cents=subtotal_cents,
            whatsapp_message=whatsapp_message,
            whatsapp_url=whatsapp_url,
            created_at=now_utc,
            items=tuple(item_records),
        )
        stored = self._order_repo.save(record)
        return self._record_to_schema(stored)

    def get_order(self, order_id: str) -> OrderResponse:
        record = self._order_repo.get_by_order_id(order_id)
        if record is None:
            raise OrderNotFoundError(f"Pedido no encontrado: {order_id}")
        return self._record_to_schema(record)

    def list_orders(
        self,
        *,
        status: OrderStatus | None = None,
        user_id: str | None = None,
        page: int = 1,
        page_size: int = 20,
    ) -> PaginatedResponse[OrderResponse]:
        records = self._order_repo.list_all(
            status=status.value if status is not None else None,
            user_id=user_id,
        )
        total = len(records)
        total_pages = max(1, math.ceil(total / page_size))
        start = (page - 1) * page_size
        end = start + page_size
        return PaginatedResponse(
            items=[self._record_to_schema(record) for record in records[start:end]],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    def update_order_status(self, order_id: str, new_status: OrderStatus) -> OrderResponse:
        existing = self._order_repo.get_by_order_id(order_id)
        if existing is None:
            raise OrderNotFoundError(f"Pedido no encontrado: {order_id}")

        current_status = OrderStatus(existing.status)
        if current_status in TERMINAL_ORDER_STATUSES:
            raise InvalidOrderError(
                f"El pedido #{order_id} ya está finalizado ({current_status.value}) "
                "y no puede cambiar de estado."
            )

        updated = self._order_repo.update_status(order_id, new_status.value)
        if updated is None:
            raise OrderNotFoundError(f"Pedido no encontrado: {order_id}")
        return self._record_to_schema(updated)

    def cancel_own_order(self, order_id: str, *, user_id: str) -> OrderResponse:
        existing = self._order_repo.get_by_order_id(order_id)
        if existing is None:
            raise OrderNotFoundError(f"Pedido no encontrado: {order_id}")
        if existing.user_id != user_id:
            raise ForbiddenError("No tenés permisos para cancelar este pedido.")
        if OrderStatus(existing.status) != OrderStatus.PENDING_WHATSAPP:
            raise InvalidOrderError("Solo podés cancelar pedidos que estén pendientes de WhatsApp.")

        updated = self._order_repo.update_status(order_id, OrderStatus.CANCELLED.value)
        if updated is None:
            raise OrderNotFoundError(f"Pedido no encontrado: {order_id}")
        return self._record_to_schema(updated)

    def _record_to_schema(self, record: OrderRecord) -> OrderResponse:
        whatsapp_url = record.whatsapp_url
        if OrderStatus(record.status) == OrderStatus.PENDING_WHATSAPP:
            try:
                whatsapp_url = self._whatsapp_service.build_whatsapp_url(record.whatsapp_message)
            except ConfigurationError:
                whatsapp_url = record.whatsapp_url

        return OrderResponse(
            order_id=record.order_id,
            user_id=record.user_id,
            status=OrderStatus(record.status),
            customer_name=record.customer_name,
            customer_phone=record.customer_phone,
            notes=record.notes,
            currency=CurrencyCode(record.currency),
            items=[
                OrderItemSchema(
                    product_id=item.product_id,
                    product_name=item.product_name,
                    unit_price=cents_to_decimal(item.unit_price_cents),
                    quantity=item.quantity,
                    line_total=cents_to_decimal(item.line_total_cents),
                )
                for item in record.items
            ],
            subtotal=cents_to_decimal(record.subtotal_cents),
            total=cents_to_decimal(record.total_cents),
            created_at=record.created_at,
            whatsapp_message=record.whatsapp_message,
            whatsapp_url=whatsapp_url,
        )
