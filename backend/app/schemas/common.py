from enum import Enum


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
    """Active currencies (Phase 1: ARS; Phase 2+: USD, VES)."""

    ARS = "ARS"


class OrderStatus(str, Enum):
    """Order lifecycle status."""

    PENDING_WHATSAPP = "pending_whatsapp"
