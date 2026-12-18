from dataclasses import dataclass
from datetime import date, datetime
from typing import Protocol


@dataclass(frozen=True)
class UserRecord:
    """Persistence representation of a user account."""

    id: str
    name: str
    email: str
    phone: str | None
    password_hash: str
    role: str
    is_active: bool
    created_at: datetime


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
    deleted_at: datetime | None = None
    images: tuple[str, ...] = ()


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
    user_id: str | None = None


class UserRepository(Protocol):
    """Abstract data-access interface for user accounts."""

    def get_by_id(self, user_id: str) -> UserRecord | None: ...

    def get_by_email(self, email: str) -> UserRecord | None: ...

    def create(self, user: UserRecord) -> UserRecord: ...


class ProductRepository(Protocol):
    """Abstract data-access interface for catalog products."""

    def list_all(self, *, include_deleted: bool = False) -> list[ProductRecord]: ...

    def get_by_id(
        self,
        product_id: str,
        *,
        include_deleted: bool = False,
    ) -> ProductRecord | None: ...

    def create(self, record: ProductRecord) -> ProductRecord: ...

    def update(self, record: ProductRecord) -> ProductRecord: ...


class OrderRepository(Protocol):
    """Abstract data-access interface for customer orders."""

    def next_order_id(self, order_date: date) -> str: ...

    def save(self, order: OrderRecord) -> OrderRecord: ...

    def get_by_order_id(self, order_id: str) -> OrderRecord | None: ...

    def list_all(
        self,
        *,
        status: str | None = None,
        user_id: str | None = None,
    ) -> list[OrderRecord]: ...

    def update_status(self, order_id: str, new_status: str) -> OrderRecord | None: ...
