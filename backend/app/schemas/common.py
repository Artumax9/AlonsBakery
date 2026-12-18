from enum import Enum
from typing import Generic, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class UserRole(str, Enum):
    """Supported user roles."""

    CUSTOMER = "customer"
    ADMIN = "admin"


class ProductCategory(str, Enum):
    """Supported menu categories."""

    DESSERTS = "desserts"
    SAVORY = "savory"
    DRINKS = "drinks"
    COMBOS = "combos"


CATEGORY_ORDER: tuple[ProductCategory, ...] = (
    ProductCategory.DESSERTS,
    ProductCategory.SAVORY,
    ProductCategory.DRINKS,
    ProductCategory.COMBOS,
)

CATEGORY_LABELS: dict[ProductCategory, str] = {
    ProductCategory.DESSERTS: "Postres",
    ProductCategory.SAVORY: "Salados",
    ProductCategory.DRINKS: "Bebidas",
    ProductCategory.COMBOS: "Combos",
}


class CurrencyCode(str, Enum):
    """Active currencies (Phases 1–3: ARS; Phase 4: USD, VES)."""

    ARS = "ARS"


class OrderStatus(str, Enum):
    """Order fulfillment lifecycle statuses."""

    PENDING_WHATSAPP = "pending_whatsapp"
    CONFIRMED = "confirmed"
    PREPARING = "preparing"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


TERMINAL_ORDER_STATUSES: frozenset[OrderStatus] = frozenset(
    {OrderStatus.COMPLETED, OrderStatus.CANCELLED}
)


class PaginatedResponse(BaseModel, Generic[T]):
    """Standard paginated response envelope."""

    items: list[T]
    total: int = Field(ge=0)
    page: int = Field(ge=1)
    page_size: int = Field(ge=1)
    total_pages: int = Field(ge=1)
