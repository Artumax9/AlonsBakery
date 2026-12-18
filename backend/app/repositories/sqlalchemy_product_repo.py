from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session, sessionmaker

from app.db.models import ProductModel
from app.repositories.base import ProductRecord


class SQLAlchemyProductRepository:
    """SQLAlchemy implementation of ProductRepository (PostgreSQL & SQLite compatible)."""

    def __init__(self, session_factory: sessionmaker[Session]) -> None:
        self._session_factory = session_factory

    def list_all(self, *, include_deleted: bool = False) -> list[ProductRecord]:
        with self._session_factory() as session:
            stmt = select(ProductModel)
            if not include_deleted:
                stmt = stmt.where(ProductModel.deleted_at.is_(None))
            stmt = stmt.order_by(ProductModel.sort_order.asc(), ProductModel.name.asc())
            rows = session.scalars(stmt).all()
            return [self._to_record(row) for row in rows]

    def get_by_id(
        self,
        product_id: str,
        *,
        include_deleted: bool = False,
    ) -> ProductRecord | None:
        with self._session_factory() as session:
            model = session.get(ProductModel, product_id)
            if model is None:
                return None
            if not include_deleted and model.deleted_at is not None:
                return None
            return self._to_record(model)

    def create(self, record: ProductRecord) -> ProductRecord:
        now = datetime.now(timezone.utc)
        with self._session_factory() as session:
            model = ProductModel(
                id=record.id,
                name=record.name,
                description=record.description,
                category=record.category,
                price_cents=record.price_cents,
                currency=record.currency,
                image_url=record.image_url,
                is_available=record.is_available,
                sort_order=record.sort_order,
                deleted_at=record.deleted_at,
                created_at=now,
                updated_at=now,
            )
            session.add(model)
            session.commit()
            session.refresh(model)
            return self._to_record(model)

    def update(self, record: ProductRecord) -> ProductRecord:
        now = datetime.now(timezone.utc)
        with self._session_factory() as session:
            model = session.get(ProductModel, record.id)
            if model is None:
                raise KeyError(record.id)
            model.name = record.name
            model.description = record.description
            model.category = record.category
            model.price_cents = record.price_cents
            model.currency = record.currency
            model.image_url = record.image_url
            model.is_available = record.is_available
            model.sort_order = record.sort_order
            model.deleted_at = record.deleted_at
            model.updated_at = now
            session.commit()
            session.refresh(model)
            return self._to_record(model)

    @staticmethod
    def _to_record(model: ProductModel) -> ProductRecord:
        return ProductRecord(
            id=model.id,
            name=model.name,
            description=model.description,
            category=model.category,
            price_cents=model.price_cents,
            currency=model.currency,
            image_url=model.image_url,
            is_available=model.is_available,
            sort_order=model.sort_order,
            deleted_at=model.deleted_at,
        )
