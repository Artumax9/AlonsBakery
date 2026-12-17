from typing import Annotated

from fastapi import Depends, Request

from app.core.config import Settings
from app.repositories.base import OrderRepository, ProductRepository
from app.repositories.sqlite_db import SQLiteDatabase
from app.repositories.sqlite_order_repo import SQLiteOrderRepository
from app.repositories.sqlite_product_repo import SQLiteProductRepository
from app.services.order_service import OrderService
from app.services.product_service import ProductService
from app.services.whatsapp_service import WhatsAppService


def get_app_settings(request: Request) -> Settings:
    """Retrieve the active Settings instance attached to the FastAPI app."""
    return request.app.state.settings


def get_database(request: Request) -> SQLiteDatabase:
    """Retrieve the active SQLiteDatabase instance attached to the FastAPI app."""
    return request.app.state.db


def get_product_repository(
    db: Annotated[SQLiteDatabase, Depends(get_database)],
) -> ProductRepository:
    """Provide the active ProductRepository (swap here for PostgreSQL in Phase 2)."""
    return SQLiteProductRepository(db)


def get_order_repository(
    db: Annotated[SQLiteDatabase, Depends(get_database)],
) -> OrderRepository:
    """Provide the active OrderRepository (swap here for PostgreSQL in Phase 2)."""
    return SQLiteOrderRepository(db)


def get_product_service(
    product_repo: Annotated[ProductRepository, Depends(get_product_repository)],
) -> ProductService:
    """Provide ProductService wired with the active ProductRepository."""
    return ProductService(product_repo=product_repo)


def get_whatsapp_service(
    settings: Annotated[Settings, Depends(get_app_settings)],
) -> WhatsAppService:
    """Provide WhatsAppService configured from application settings."""
    return WhatsAppService(
        store_name=settings.store_name,
        store_phone=settings.whatsapp_phone,
    )


def get_order_service(
    product_repo: Annotated[ProductRepository, Depends(get_product_repository)],
    order_repo: Annotated[OrderRepository, Depends(get_order_repository)],
    whatsapp_service: Annotated[WhatsAppService, Depends(get_whatsapp_service)],
) -> OrderService:
    """Provide OrderService wired with repositories and WhatsApp formatting."""
    return OrderService(
        product_repo=product_repo,
        order_repo=order_repo,
        whatsapp_service=whatsapp_service,
    )
