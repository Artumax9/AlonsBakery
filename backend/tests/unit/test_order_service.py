from datetime import date
from decimal import Decimal

import pytest

from app.core.exceptions import (
    InvalidOrderError,
    OrderNotFoundError,
    ProductNotFoundError,
    ProductUnavailableError,
)
from app.repositories.base import OrderRecord, ProductRecord
from app.schemas.order import CartItemCreate, OrderCreate
from app.services.order_service import OrderService
from app.services.whatsapp_service import WhatsAppService


class FakeProductRepo:
    def __init__(self, products: list[ProductRecord]) -> None:
        self._by_id = {p.id: p for p in products}

    def list_all(self, *, include_deleted: bool = False) -> list[ProductRecord]:
        if include_deleted:
            return list(self._by_id.values())
        return [p for p in self._by_id.values() if p.deleted_at is None]

    def get_by_id(
        self,
        product_id: str,
        *,
        include_deleted: bool = False,
    ) -> ProductRecord | None:
        item = self._by_id.get(product_id)
        if item is None:
            return None
        if not include_deleted and item.deleted_at is not None:
            return None
        return item

    def create(self, record: ProductRecord) -> ProductRecord:
        self._by_id[record.id] = record
        return record

    def update(self, record: ProductRecord) -> ProductRecord:
        self._by_id[record.id] = record
        return record


class FakeOrderRepo:
    def __init__(self) -> None:
        self._seq = 0
        self.saved: dict[str, OrderRecord] = {}

    def next_order_id(self, order_date: date) -> str:
        self._seq += 1
        return f"AB-{order_date.strftime('%Y%m%d')}-{self._seq:04d}"

    def save(self, order: OrderRecord) -> OrderRecord:
        self.saved[order.order_id] = order
        return order

    def get_by_order_id(self, order_id: str) -> OrderRecord | None:
        return self.saved.get(order_id)

    def list_all(
        self,
        *,
        status: str | None = None,
        user_id: str | None = None,
    ) -> list[OrderRecord]:
        items = list(self.saved.values())
        if status is not None:
            items = [item for item in items if item.status == status]
        if user_id is not None:
            items = [item for item in items if item.user_id == user_id]
        return items

    def update_status(self, order_id: str, new_status: str) -> OrderRecord | None:
        existing = self.saved.get(order_id)
        if existing is None:
            return None
        updated = OrderRecord(**{**existing.__dict__, "status": new_status})
        self.saved[order_id] = updated
        return updated


def _catalog() -> list[ProductRecord]:
    return [
        ProductRecord(
            id="quesillo-tradicional",
            name="Quesillo Tradicional",
            description="Quesillo artesanal.",
            category="desserts",
            price_cents=650000,
            currency="ARS",
            image_url="/images/products/quesillo-tradicional.svg",
            is_available=True,
            sort_order=1,
        ),
        ProductRecord(
            id="torta-marquesa-chocolate",
            name="Marquesa de Chocolate",
            description="Agotada.",
            category="desserts",
            price_cents=690000,
            currency="ARS",
            image_url="/images/products/torta-marquesa-chocolate.svg",
            is_available=False,
            sort_order=2,
        ),
    ]


def test_create_order_computes_authoritative_totals_and_merges_duplicates() -> None:
    order_repo = FakeOrderRepo()
    service = OrderService(
        product_repo=FakeProductRepo(_catalog()),
        order_repo=order_repo,
        whatsapp_service=WhatsAppService("Alon's Bakery", "5491155550000"),
    )
    payload = OrderCreate(
        customer_name="Carlos Pérez",
        customer_phone="+54 9 11 5555-9999",
        notes="Entrega en Palermo",
        items=[
            CartItemCreate(product_id="quesillo-tradicional", quantity=1),
            CartItemCreate(product_id="quesillo-tradicional", quantity=2),
        ],
    )

    order = service.create_order(payload)

    assert order.order_id.startswith("AB-")
    assert len(order.items) == 1
    assert order.items[0].quantity == 3
    assert order.items[0].unit_price == Decimal("6500.00")
    assert order.items[0].line_total == Decimal("19500.00")
    assert order.subtotal == Decimal("19500.00")
    assert order.total == Decimal("19500.00")
    assert order.order_id in order_repo.saved

    fetched = service.get_order(order.order_id)
    assert fetched.order_id == order.order_id


def test_create_order_rejects_unknown_unavailable_and_excess_quantity() -> None:
    service = OrderService(
        product_repo=FakeProductRepo(_catalog()),
        order_repo=FakeOrderRepo(),
        whatsapp_service=WhatsAppService("Alon's Bakery", "5491155550000"),
    )

    with pytest.raises(ProductNotFoundError):
        service.create_order(
            OrderCreate(
                customer_name="Ana",
                customer_phone="1155551234",
                items=[CartItemCreate(product_id="ghost-item", quantity=1)],
            )
        )

    with pytest.raises(ProductUnavailableError):
        service.create_order(
            OrderCreate(
                customer_name="Ana",
                customer_phone="1155551234",
                items=[CartItemCreate(product_id="torta-marquesa-chocolate", quantity=1)],
            )
        )

    with pytest.raises(InvalidOrderError):
        service.create_order(
            OrderCreate(
                customer_name="Ana",
                customer_phone="1155551234",
                items=[
                    CartItemCreate(product_id="quesillo-tradicional", quantity=20),
                    CartItemCreate(product_id="quesillo-tradicional", quantity=15),
                ],
            )
        )

    with pytest.raises(OrderNotFoundError):
        service.get_order("AB-20261217-9999")
