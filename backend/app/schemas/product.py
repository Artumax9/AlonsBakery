from datetime import datetime
from decimal import Decimal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_serializer,
    field_validator,
    model_validator,
)

from app.schemas.common import CurrencyCode, ProductCategory

MAX_PRODUCT_IMAGES = 8


def _clean_image_list(values: list[str]) -> list[str]:
    cleaned: list[str] = []
    for raw in values:
        url = raw.strip()
        if not url:
            raise ValueError("Cada imagen debe tener una URL válida")
        if len(url) > 500:
            raise ValueError("La URL de la imagen es demasiado larga")
        cleaned.append(url)
    if not cleaned:
        raise ValueError("El producto debe tener al menos una imagen")
    if len(cleaned) > MAX_PRODUCT_IMAGES:
        raise ValueError(f"Podés cargar como máximo {MAX_PRODUCT_IMAGES} imágenes por producto")
    return cleaned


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
                "images": ["/images/products/quesillo-tradicional.svg"],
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
    images: list[str] = Field(default_factory=list)
    is_available: bool

    @field_serializer("price")
    def serialize_price(self, value: Decimal) -> float:
        return float(value.quantize(Decimal("0.01")))


class AdminProductSchema(ProductSchema):
    """Admin representation of a product including soft-delete status."""

    deleted_at: datetime | None = None


class ProductCreate(BaseModel):
    """Admin payload for creating a new product or combo."""

    model_config = ConfigDict(extra="forbid")

    id: str | None = Field(default=None, min_length=2, max_length=100)
    name: str = Field(min_length=2, max_length=120)
    description: str = Field(min_length=5, max_length=1000)
    category: ProductCategory
    price: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    image_url: str | None = Field(default=None, min_length=1, max_length=500)
    images: list[str] | None = Field(default=None, min_length=1, max_length=MAX_PRODUCT_IMAGES)
    is_available: bool = True

    @field_validator("name", "description")
    @classmethod
    def strip_required(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Este campo no puede estar vacío")
        return cleaned

    @field_validator("image_url")
    @classmethod
    def strip_image_url(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("La imagen del producto no puede estar vacía")
        return cleaned

    @field_validator("images")
    @classmethod
    def validate_images(cls, value: list[str] | None) -> list[str] | None:
        if value is None:
            return None
        return _clean_image_list(value)

    @model_validator(mode="after")
    def ensure_gallery(self) -> "ProductCreate":
        if self.images:
            self.image_url = self.images[0]
        elif self.image_url:
            self.images = [self.image_url]
        else:
            raise ValueError("Debés incluir al menos una imagen para el producto")
        return self


class ProductUpdate(BaseModel):
    """Admin payload for partially updating an existing product or combo."""

    model_config = ConfigDict(extra="forbid")

    name: str | None = Field(default=None, min_length=2, max_length=120)
    description: str | None = Field(default=None, min_length=5, max_length=1000)
    category: ProductCategory | None = None
    price: Decimal | None = Field(default=None, gt=0, max_digits=12, decimal_places=2)
    image_url: str | None = Field(default=None, min_length=1, max_length=500)
    images: list[str] | None = Field(default=None, min_length=1, max_length=MAX_PRODUCT_IMAGES)
    is_available: bool | None = None

    @field_validator("name", "description", "image_url")
    @classmethod
    def strip_optional(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Este campo no puede estar vacío")
        return cleaned

    @field_validator("images")
    @classmethod
    def validate_images(cls, value: list[str] | None) -> list[str] | None:
        if value is None:
            return None
        return _clean_image_list(value)


class ImageUploadResponse(BaseModel):
    """Response returned after successfully uploading a product image."""

    image_url: str
