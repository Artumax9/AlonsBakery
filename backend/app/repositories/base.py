from dataclasses import dataclass
from datetime import date, datetime
from typing import Protocol


@dataclass(frozen=True)
class ProductRecord:
    """Persistence representation of a catalog product or combo."""

    id: str
    name: str
    description: str
    category: str
    price_cents: int
    currency: str
    image_url: str
    is_available: bool
    sort_order: int = 0


@dataclass(frozen=True)
class OrderItemRecord:
    """Persistence representation of a line item inside an order."""

    product_id: str
    product_name: str
    unit_price_cents: int
    quantity: int
    line_total_cents: int


@dataclass(frozen=True)
class OrderRecord:
    """Persistence representation of a customer order."""

    order_id: str
    status: str
    customer_name: str
    customer_phone: str
    notes: str | None
    currency: str
    subtotal_cents: int
    total_cents: int
    whatsapp_message: str
    whatsapp_url: str
    created_at: datetime
    items: tuple[OrderItemRecord, ...]


class ProductRepository(Protocol):
    """Abstract data-access interface for catalog products."""

    def list_all(self) -> list[ProductRecord]:
        """Return all catalog products ordered deterministically."""
        ...

    def get_by_id(self, product_id: str) -> ProductRecord | None:
        """Return a single product by ID, or None if not found."""
        ...


class OrderRepository(Protocol):
    """Abstract data-access interface for customer orders."""

    def next_order_id(self, order_date: date) -> str:
        """Generate the next unique human-readable Order ID for the given date."""
        ...

    def save(self, order: OrderRecord) -> OrderRecord:
        """Persist a new order with its items and return the stored record."""
        ...

    def get_by_order_id(self, order_id: str) -> OrderRecord | None:
        """Return an order by its human-readable Order ID, or None if not found."""
        ...
