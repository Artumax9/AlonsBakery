from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_serializer

from app.schemas.common import CurrencyCode, ProductCategory


class CategorySchema(BaseModel):
    """Public representation of a menu category."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "id": "combos",
                "label": "Combos",
                "product_count": 3,
            }
        }
    )

    id: ProductCategory
    label: str
    product_count: int = Field(ge=0)


class ProductSchema(BaseModel):
    """Public representation of a menu product or combo."""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "id": "quesillo-tradicional",
                "name": "Quesillo Tradicional",
                "description": "Clásico quesillo venezolano de leche condensada con caramelo.",
                "category": "desserts",
                "price": 6500.0,
                "currency": "ARS",
                "image_url": "/images/products/quesillo-tradicional.svg",
                "is_available": True,
            }
        }
    )

    id: str
    name: str
    description: str
    category: ProductCategory
    price: Decimal = Field(gt=0)
    currency: CurrencyCode = CurrencyCode.ARS
    image_url: str
    is_available: bool

    @field_serializer("price")
    def serialize_price(self, value: Decimal) -> float:
        return float(value.quantize(Decimal("0.01")))
