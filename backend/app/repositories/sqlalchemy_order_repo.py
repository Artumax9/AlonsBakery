from datetime import date, datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload, sessionmaker

from app.db.models import DailyOrderSequenceModel, OrderItemModel, OrderModel
from app.repositories.base import OrderItemRecord, OrderRecord


class SQLAlchemyOrderRepository:
    """SQLAlchemy implementation of OrderRepository (PostgreSQL & SQLite compatible)."""

    def __init__(self, session_factory: sessionmaker[Session]) -> None:
        self._session_factory = session_factory

    def next_order_id(self, order_date: date) -> str:
        date_key = order_date.strftime("%Y%m%d")
        with self._session_factory() as session:
            row = session.get(DailyOrderSequenceModel, date_key)
            if row is None:
                row = DailyOrderSequenceModel(order_date=date_key, last_seq=1)
                session.add(row)
                seq = 1
            else:
                row.last_seq += 1
                seq = row.last_seq
            session.commit()
        return f"AB-{date_key}-{seq:04d}"

    def save(self, order: OrderRecord) -> OrderRecord:
        with self._session_factory() as session:
            model = OrderModel(
                order_id=order.order_id,
                user_id=order.user_id,
                status=order.status,
                customer_name=order.customer_name,
                customer_phone=order.customer_phone,
                notes=order.notes,
                currency=order.currency,
                subtotal_cents=order.subtotal_cents,
                total_cents=order.total_cents,
                whatsapp_message=order.whatsapp_message,
                whatsapp_url=order.whatsapp_url,
                created_at=order.created_at,
                updated_at=order.created_at,
                items=[
                    OrderItemModel(
                        product_id=item.product_id,
                        product_name=item.product_name,
                        unit_price_cents=item.unit_price_cents,
                        quantity=item.quantity,
                        line_total_cents=item.line_total_cents,
                    )
                    for item in order.items
                ],
            )
            session.add(model)
            session.commit()
            session.refresh(model)
            return self._to_record(model)

    def get_by_order_id(self, order_id: str) -> OrderRecord | None:
        with self._session_factory() as session:
            stmt = (
                select(OrderModel)
                .options(selectinload(OrderModel.items))
                .where(OrderModel.order_id == order_id)
            )
            model = session.scalar(stmt)
            return self._to_record(model) if model is not None else None

    def list_all(
        self,
        *,
        status: str | None = None,
        user_id: str | None = None,
    ) -> list[OrderRecord]:
        with self._session_factory() as session:
            stmt = select(OrderModel).options(selectinload(OrderModel.items))
            if status is not None:
                stmt = stmt.where(OrderModel.status == status)
            if user_id is not None:
                stmt = stmt.where(OrderModel.user_id == user_id)
            stmt = stmt.order_by(OrderModel.created_at.desc(), OrderModel.order_id.desc())
            rows = session.scalars(stmt).all()
            return [self._to_record(row) for row in rows]

    def update_status(self, order_id: str, new_status: str) -> OrderRecord | None:
        with self._session_factory() as session:
            stmt = (
                select(OrderModel)
                .options(selectinload(OrderModel.items))
                .where(OrderModel.order_id == order_id)
            )
            model = session.scalar(stmt)
            if model is None:
                return None
            model.status = new_status
            model.updated_at = datetime.now(timezone.utc)
            session.commit()
            session.refresh(model)
            return self._to_record(model)

    @staticmethod
    def _to_record(model: OrderModel) -> OrderRecord:
        return OrderRecord(
            order_id=model.order_id,
            user_id=model.user_id,
            status=model.status,
            customer_name=model.customer_name,
            customer_phone=model.customer_phone,
            notes=model.notes,
            currency=model.currency,
            subtotal_cents=model.subtotal_cents,
            total_cents=model.total_cents,
            whatsapp_message=model.whatsapp_message,
            whatsapp_url=model.whatsapp_url,
            created_at=model.created_at,
            items=tuple(
                OrderItemRecord(
                    product_id=item.product_id,
                    product_name=item.product_name,
                    unit_price_cents=item.unit_price_cents,
                    quantity=item.quantity,
                    line_total_cents=item.line_total_cents,
                )
                for item in model.items
            ),
        )
