import re
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator

from app.schemas.common import CurrencyCode, OrderStatus

PHONE_ALLOWED_RE = re.compile(r"^\+?[\d\s\-()]+$")


class CartItemCreate(BaseModel):
    """Customer-selected product and quantity for checkout."""

    model_config = ConfigDict(extra="forbid")

    product_id: str = Field(min_length=1, max_length=100)
    quantity: int = Field(ge=1, le=30)

    @field_validator("product_id")
    @classmethod
    def strip_product_id(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("product_id no puede estar vacío")
        return cleaned


class OrderCreate(BaseModel):
    """Checkout request payload. Client prices/totals are forbidden."""

    model_config = ConfigDict(
        extra="forbid",
        json_schema_extra={
            "example": {
                "customer_name": "María González",
                "customer_phone": "+54 9 11 5555-1234",
                "notes": "Retiro hoy a las 18hs",
                "items": [
                    {"product_id": "combo-desayuno-cachitos", "quantity": 1},
                    {"product_id": "quesillo-tradicional", "quantity": 2},
                ],
            }
        },
    )

    customer_name: str = Field(min_length=2, max_length=100)
    customer_phone: str = Field(min_length=7, max_length=30)
    notes: str | None = Field(default=None, max_length=300)
    items: list[CartItemCreate] = Field(min_length=1)

    @field_validator("customer_name")
    @classmethod
    def validate_customer_name(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2 or len(cleaned) > 100:
            raise ValueError("El nombre debe tener entre 2 y 100 caracteres")
        return cleaned

    @field_validator("customer_phone")
    @classmethod
    def validate_customer_phone(cls, value: str) -> str:
        cleaned = value.strip()
        if not PHONE_ALLOWED_RE.match(cleaned):
            raise ValueError("El teléfono contiene caracteres inválidos")
        digits = re.sub(r"\D", "", cleaned)
        if len(digits) < 7 or len(digits) > 20:
            raise ValueError("El teléfono debe tener entre 7 y 20 dígitos")
        return cleaned

    @field_validator("notes")
    @classmethod
    def normalize_notes(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned if cleaned else None


class OrderItemSchema(BaseModel):
    """Server-verified line item snapshot returned in order responses."""

    product_id: str
    product_name: str
    unit_price: Decimal = Field(gt=0)
    quantity: int = Field(ge=1, le=30)
    line_total: Decimal = Field(gt=0)

    @field_serializer("unit_price", "line_total")
    def serialize_money(self, value: Decimal) -> float:
        return float(value.quantize(Decimal("0.01")))


class OrderStatusUpdate(BaseModel):
    """Admin payload for updating an order's fulfillment status."""

    model_config = ConfigDict(extra="forbid")

    status: OrderStatus


class OrderResponse(BaseModel):
    """Persisted order confirmation including WhatsApp handoff message and URL."""

    order_id: str
    user_id: str | None = None
    status: OrderStatus
    customer_name: str
    customer_phone: str
    notes: str | None = None
    currency: CurrencyCode = CurrencyCode.ARS
    items: list[OrderItemSchema]
    subtotal: Decimal = Field(gt=0)
    total: Decimal = Field(gt=0)
    created_at: datetime
    whatsapp_message: str
    whatsapp_url: str

    @field_serializer("subtotal", "total")
    def serialize_totals(self, value: Decimal) -> float:
        return float(value.quantize(Decimal("0.01")))
