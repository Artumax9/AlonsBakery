import sqlite3

from app.repositories.base import ProductRecord
from app.repositories.sqlite_db import SQLiteDatabase


class SQLiteProductRepository:
    """SQLite implementation of ProductRepository."""

    def __init__(self, db: SQLiteDatabase) -> None:
        self._db = db

    def list_all(self) -> list[ProductRecord]:
        with self._db.connect() as conn:
            rows = conn.execute(
                """
                SELECT id, name, description, category, price_cents,
                       currency, image_url, is_available, sort_order
                FROM products
                ORDER BY sort_order ASC, name ASC
                """
            ).fetchall()
        return [self._row_to_record(row) for row in rows]

    def get_by_id(self, product_id: str) -> ProductRecord | None:
        with self._db.connect() as conn:
            row = conn.execute(
                """
                SELECT id, name, description, category, price_cents,
                       currency, image_url, is_available, sort_order
                FROM products
                WHERE id = ?
                """,
                (product_id,),
            ).fetchone()
        return self._row_to_record(row) if row is not None else None

    @staticmethod
    def _row_to_record(row: sqlite3.Row) -> ProductRecord:
        return ProductRecord(
            id=row["id"],
            name=row["name"],
            description=row["description"],
            category=row["category"],
            price_cents=row["price_cents"],
            currency=row["currency"],
            image_url=row["image_url"],
            is_available=bool(row["is_available"]),
            sort_order=row["sort_order"],
        )
