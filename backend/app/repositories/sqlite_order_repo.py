from datetime import date, datetime

from app.repositories.base import OrderItemRecord, OrderRecord
from app.repositories.sqlite_db import SQLiteDatabase


class SQLiteOrderRepository:
    """SQLite implementation of OrderRepository."""

    def __init__(self, db: SQLiteDatabase) -> None:
        self._db = db

    def next_order_id(self, order_date: date) -> str:
        date_key = order_date.strftime("%Y%m%d")
        with self._db.connect() as conn:
            row = conn.execute(
                """
                INSERT INTO daily_order_sequences (order_date, last_seq)
                VALUES (?, 1)
                ON CONFLICT(order_date) DO UPDATE SET last_seq = last_seq + 1
                RETURNING last_seq
                """,
                (date_key,),
            ).fetchone()
            seq = int(row["last_seq"])
        return f"AB-{date_key}-{seq:04d}"

    def save(self, order: OrderRecord) -> OrderRecord:
        with self._db.connect() as conn:
            conn.execute(
                """
                INSERT INTO orders (
                    order_id, status, customer_name, customer_phone, notes,
                    currency, subtotal_cents, total_cents,
                    whatsapp_message, whatsapp_url, created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    order.order_id,
                    order.status,
                    order.customer_name,
                    order.customer_phone,
                    order.notes,
                    order.currency,
                    order.subtotal_cents,
                    order.total_cents,
                    order.whatsapp_message,
                    order.whatsapp_url,
                    order.created_at.isoformat(),
                ),
            )
            conn.executemany(
                """
                INSERT INTO order_items (
                    order_id, product_id, product_name,
                    unit_price_cents, quantity, line_total_cents
                )
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                [
                    (
                        order.order_id,
                        item.product_id,
                        item.product_name,
                        item.unit_price_cents,
                        item.quantity,
                        item.line_total_cents,
                    )
                    for item in order.items
                ],
            )
        return order

    def get_by_order_id(self, order_id: str) -> OrderRecord | None:
        with self._db.connect() as conn:
            order_row = conn.execute(
                """
                SELECT order_id, status, customer_name, customer_phone, notes,
                       currency, subtotal_cents, total_cents,
                       whatsapp_message, whatsapp_url, created_at
                FROM orders
                WHERE order_id = ?
                """,
                (order_id,),
            ).fetchone()
            if order_row is None:
                return None

            item_rows = conn.execute(
                """
                SELECT product_id, product_name, unit_price_cents, quantity, line_total_cents
                FROM order_items
                WHERE order_id = ?
                ORDER BY id ASC
                """,
                (order_id,),
            ).fetchall()

        items = tuple(
            OrderItemRecord(
                product_id=row["product_id"],
                product_name=row["product_name"],
                unit_price_cents=row["unit_price_cents"],
                quantity=row["quantity"],
                line_total_cents=row["line_total_cents"],
            )
            for row in item_rows
        )
        return OrderRecord(
            order_id=order_row["order_id"],
            status=order_row["status"],
            customer_name=order_row["customer_name"],
            customer_phone=order_row["customer_phone"],
            notes=order_row["notes"],
            currency=order_row["currency"],
            subtotal_cents=order_row["subtotal_cents"],
            total_cents=order_row["total_cents"],
            whatsapp_message=order_row["whatsapp_message"],
            whatsapp_url=order_row["whatsapp_url"],
            created_at=datetime.fromisoformat(order_row["created_at"]),
            items=items,
        )
