import sqlite3
from pathlib import Path

from app.repositories.seed_data import SEED_PRODUCTS

SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('desserts', 'savory', 'drinks', 'combos')),
    price_cents INTEGER NOT NULL CHECK (price_cents > 0),
    currency TEXT NOT NULL DEFAULT 'ARS',
    image_url TEXT NOT NULL,
    is_available INTEGER NOT NULL DEFAULT 1 CHECK (is_available IN (0, 1)),
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS daily_order_sequences (
    order_date TEXT PRIMARY KEY,
    last_seq INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
    order_id TEXT PRIMARY KEY,
    status TEXT NOT NULL DEFAULT 'pending_whatsapp',
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    notes TEXT,
    currency TEXT NOT NULL DEFAULT 'ARS',
    subtotal_cents INTEGER NOT NULL CHECK (subtotal_cents > 0),
    total_cents INTEGER NOT NULL CHECK (total_cents > 0),
    whatsapp_message TEXT NOT NULL,
    whatsapp_url TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    product_name TEXT NOT NULL,
    unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents > 0),
    quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 99),
    line_total_cents INTEGER NOT NULL CHECK (line_total_cents > 0)
);
"""


def resolve_sqlite_path(database_url: str) -> str:
    """Convert a sqlite:/// URL into a filesystem path or ':memory:'."""
    prefix = "sqlite:///"
    if database_url.startswith(prefix):
        raw_path = database_url[len(prefix) :]
        if raw_path == ":memory:":
            return ":memory:"
        path = Path(raw_path)
        path.parent.mkdir(parents=True, exist_ok=True)
        return str(path)
    path = Path(database_url)
    path.parent.mkdir(parents=True, exist_ok=True)
    return str(path)


class SQLiteDatabase:
    """Lightweight SQLite connection and schema manager for Phase 1."""

    def __init__(self, database_url: str) -> None:
        self.db_path = resolve_sqlite_path(database_url)

    def connect(self) -> sqlite3.Connection:
        """Open a SQLite connection with foreign keys and Row factory enabled."""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON;")
        return conn

    def initialize(self) -> None:
        """Create tables if they do not exist."""
        with self.connect() as conn:
            conn.executescript(SCHEMA_SQL)

    def seed_products(self) -> None:
        """Insert default Venezuelan catalog items idempotently."""
        with self.connect() as conn:
            conn.executemany(
                """
                INSERT OR IGNORE INTO products (
                    id, name, description, category, price_cents,
                    currency, image_url, is_available, sort_order
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                [
                    (
                        item.id,
                        item.name,
                        item.description,
                        item.category,
                        item.price_cents,
                        item.currency,
                        item.image_url,
                        1 if item.is_available else 0,
                        item.sort_order,
                    )
                    for item in SEED_PRODUCTS
                ],
            )
