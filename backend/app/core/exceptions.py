from typing import Any

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


class DomainError(Exception):
    """Base exception for application domain errors."""

    def __init__(self, message: str) -> None:
        super().__init__(message)
        self.message = message


class ProductNotFoundError(DomainError):
    """Raised when a requested product ID does not exist or is soft-deleted."""


class ProductUnavailableError(DomainError):
    """Raised when a customer attempts to order an unavailable product."""


class OrderNotFoundError(DomainError):
    """Raised when a requested order ID does not exist."""


class InvalidOrderError(DomainError):
    """Raised when an order violates business rules or invalid status transition."""


class AuthenticationError(DomainError):
    """Raised when credentials or session token are missing, invalid, or expired."""


class ForbiddenError(DomainError):
    """Raised when an authenticated user lacks permissions for an operation."""


class ConflictError(DomainError):
    """Raised when creating a resource conflicts with an existing unique key."""


class MediaValidationError(DomainError):
    """Raised when an uploaded media file fails type or integrity validation."""


class PayloadTooLargeError(DomainError):
    """Raised when an uploaded file exceeds maximum permitted size."""


class ConfigurationError(DomainError):
    """Raised when required server configuration is missing or invalid."""


FIELD_LABELS_ES: dict[str, str] = {
    "email": "El correo electrónico",
    "password": "La contraseña",
    "name": "El nombre",
    "phone": "El teléfono",
    "customer_name": "El nombre",
    "customer_phone": "El teléfono",
    "notes": "Las notas",
    "items": "El carrito",
    "quantity": "La cantidad",
    "price": "El precio",
    "description": "La descripción",
    "category": "La categoría",
    "image_url": "La imagen del producto",
    "images": "Las imágenes del producto",
}


def format_validation_error_es(errors: list[dict[str, Any]]) -> str:
    """Translate Pydantic/FastAPI validation errors into clear Spanish messages."""
    if not errors:
        return "Revisá los datos ingresados e intentá nuevamente."

    first = errors[0]
    err_type = str(first.get("type", ""))
    raw_msg = str(first.get("msg", ""))
    ctx = first.get("ctx") if isinstance(first.get("ctx"), dict) else {}
    loc = first.get("loc", ())
    field_key = str(loc[-1]) if loc else ""
    field_label = FIELD_LABELS_ES.get(field_key, "Este campo")

    # Preserve custom Spanish ValueError messages raised by our own validators
    if err_type == "value_error":
        cleaned = raw_msg.removeprefix("Value error, ").strip()
        if "email" in cleaned.lower() or "correo" in field_label.lower():
            if "valid email" in cleaned.lower() or "@" in cleaned:
                return "Ingresá un correo electrónico válido (ej: tu@correo.com)."
        if cleaned and not any(
            eng in cleaned.lower() for eng in ("valid email", "should have", "field required")
        ):
            return cleaned

    if "email" in err_type or field_key == "email":
        if err_type == "missing":
            return "Ingresá tu correo electrónico."
        return "Ingresá un correo electrónico válido (ej: tu@correo.com)."

    if err_type == "missing":
        return f"{field_label} es obligatorio."

    if err_type == "string_too_short":
        min_len = ctx.get("min_length")
        if field_key == "password" and min_len == 1:
            return "Ingresá tu contraseña."
        if min_len is not None:
            return f"{field_label} debe tener al menos {min_len} caracteres."
        return f"{field_label} es demasiado corto."

    if err_type == "string_too_long":
        max_len = ctx.get("max_length")
        if max_len is not None:
            return f"{field_label} no puede superar los {max_len} caracteres."
        return f"{field_label} es demasiado largo."

    if err_type == "too_short":
        min_len = ctx.get("min_length")
        if field_key == "items":
            return "Agregá al menos un producto al pedido."
        if field_key == "images":
            return "El producto debe tener al menos una imagen."
        if min_len is not None:
            return f"{field_label} debe incluir al menos {min_len} elementos."

    if err_type == "too_long":
        max_len = ctx.get("max_length")
        if field_key == "images" and max_len is not None:
            return f"Podés cargar como máximo {max_len} imágenes por producto."
        if max_len is not None:
            return f"{field_label} supera el máximo permitido ({max_len})."

    if err_type == "greater_than":
        gt = ctx.get("gt")
        return f"{field_label} debe ser mayor que {gt}."

    if err_type == "less_than_equal":
        le = ctx.get("le")
        return f"{field_label} no puede superar {le}."

    if err_type == "extra_forbidden":
        return "La solicitud contiene campos no permitidos."

    return "Revisá los datos ingresados e intentá nuevamente."


def register_exception_handlers(app: FastAPI) -> None:
    """Map domain and validation exceptions to clean Spanish HTTP JSON responses."""

    @app.exception_handler(RequestValidationError)
    async def handle_request_validation(
        _: Request,
        exc: RequestValidationError,
    ) -> JSONResponse:
        message = format_validation_error_es(list(exc.errors()))
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            content={"detail": message},
        )

    @app.exception_handler(ProductNotFoundError)
    async def handle_product_not_found(_: Request, exc: ProductNotFoundError) -> JSONResponse:
        return JSONResponse(status_code=status.HTTP_404_NOT_FOUND, content={"detail": exc.message})

    @app.exception_handler(OrderNotFoundError)
    async def handle_order_not_found(_: Request, exc: OrderNotFoundError) -> JSONResponse:
        return JSONResponse(status_code=status.HTTP_404_NOT_FOUND, content={"detail": exc.message})

    @app.exception_handler(ProductUnavailableError)
    async def handle_product_unavailable(_: Request, exc: ProductUnavailableError) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"detail": exc.message},
        )

    @app.exception_handler(InvalidOrderError)
    async def handle_invalid_order(_: Request, exc: InvalidOrderError) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"detail": exc.message},
        )

    @app.exception_handler(MediaValidationError)
    async def handle_media_validation(_: Request, exc: MediaValidationError) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"detail": exc.message},
        )

    @app.exception_handler(PayloadTooLargeError)
    async def handle_payload_too_large(_: Request, exc: PayloadTooLargeError) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            content={"detail": exc.message},
        )

    @app.exception_handler(AuthenticationError)
    async def handle_authentication(_: Request, exc: AuthenticationError) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_401_UNAUTHORIZED,
            content={"detail": exc.message},
            headers={"WWW-Authenticate": "Bearer"},
        )

    @app.exception_handler(ForbiddenError)
    async def handle_forbidden(_: Request, exc: ForbiddenError) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_403_FORBIDDEN,
            content={"detail": exc.message},
        )

    @app.exception_handler(ConflictError)
    async def handle_conflict(_: Request, exc: ConflictError) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_409_CONFLICT,
            content={"detail": exc.message},
        )

    @app.exception_handler(ConfigurationError)
    async def handle_configuration_error(_: Request, exc: ConfigurationError) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": exc.message},
        )
