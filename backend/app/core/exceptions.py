from fastapi import FastAPI, Request, status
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


def register_exception_handlers(app: FastAPI) -> None:
    """Map domain exceptions to clean HTTP JSON responses."""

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
