from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse


class DomainError(Exception):
    """Base exception for application domain errors."""

    def __init__(self, message: str) -> None:
        super().__init__(message)
        self.message = message


class ProductNotFoundError(DomainError):
    """Raised when a requested product ID does not exist."""


class ProductUnavailableError(DomainError):
    """Raised when a customer attempts to order an unavailable product."""


class OrderNotFoundError(DomainError):
    """Raised when a requested order ID does not exist."""


class InvalidOrderError(DomainError):
    """Raised when an order violates business rules."""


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

    @app.exception_handler(ConfigurationError)
    async def handle_configuration_error(_: Request, exc: ConfigurationError) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": exc.message},
        )
