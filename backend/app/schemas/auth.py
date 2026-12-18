import re
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.schemas.common import UserRole

PHONE_ALLOWED_RE = re.compile(r"^\+?[\d\s\-()]+$")


class RegisterRequest(BaseModel):
    """Public customer registration payload."""

    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=30)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2 or len(cleaned) > 100:
            raise ValueError("El nombre debe tener entre 2 y 100 caracteres")
        return cleaned

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            return None
        if not PHONE_ALLOWED_RE.match(cleaned):
            raise ValueError("El teléfono contiene caracteres inválidos")
        digits = re.sub(r"\D", "", cleaned)
        if len(digits) < 7 or len(digits) > 20:
            raise ValueError("El teléfono debe tener entre 7 y 20 dígitos")
        return cleaned


class LoginRequest(BaseModel):
    """Email and password login payload."""

    model_config = ConfigDict(extra="forbid")

    email: EmailStr
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()


class UserOut(BaseModel):
    """Safe public representation of a user (never exposes password hash)."""

    id: str
    name: str
    email: EmailStr
    phone: str | None = None
    role: UserRole
    created_at: datetime


class TokenResponse(BaseModel):
    """Authenticated session response with Bearer JWT token."""

    access_token: str
    token_type: str = "bearer"
    user: UserOut
