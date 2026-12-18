from typing import Annotated

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.config import Settings
from app.core.exceptions import AuthenticationError, ForbiddenError
from app.db.session import DatabaseManager
from app.repositories.base import OrderRepository, ProductRepository, UserRepository
from app.repositories.sqlalchemy_order_repo import SQLAlchemyOrderRepository
from app.repositories.sqlalchemy_product_repo import SQLAlchemyProductRepository
from app.repositories.sqlalchemy_user_repo import SQLAlchemyUserRepository
from app.schemas.auth import UserOut
from app.schemas.common import UserRole
from app.services.auth_service import AuthService
from app.services.media_service import MediaService
from app.services.order_service import OrderService
from app.services.product_service import ProductService
from app.services.whatsapp_service import WhatsAppService
from app.storage.base import MediaStorage

bearer_scheme = HTTPBearer(auto_error=False)


def get_app_settings(request: Request) -> Settings:
    """Retrieve the active Settings instance attached to the FastAPI app."""
    return request.app.state.settings


def get_db_manager(request: Request) -> DatabaseManager:
    """Retrieve the active DatabaseManager instance attached to the FastAPI app."""
    return request.app.state.db


def get_media_storage(request: Request) -> MediaStorage:
    """Retrieve the active MediaStorage implementation (Local now, S3/R2 later)."""
    return request.app.state.media_storage


def get_user_repository(
    db: Annotated[DatabaseManager, Depends(get_db_manager)],
) -> UserRepository:
    """Provide the active UserRepository."""
    return SQLAlchemyUserRepository(db.session_factory)


def get_product_repository(
    db: Annotated[DatabaseManager, Depends(get_db_manager)],
) -> ProductRepository:
    """Provide the active ProductRepository (PostgreSQL/SQLAlchemy)."""
    return SQLAlchemyProductRepository(db.session_factory)


def get_order_repository(
    db: Annotated[DatabaseManager, Depends(get_db_manager)],
) -> OrderRepository:
    """Provide the active OrderRepository (PostgreSQL/SQLAlchemy)."""
    return SQLAlchemyOrderRepository(db.session_factory)


def get_auth_service(
    user_repo: Annotated[UserRepository, Depends(get_user_repository)],
    settings: Annotated[Settings, Depends(get_app_settings)],
) -> AuthService:
    """Provide AuthService wired with UserRepository and JWT settings."""
    return AuthService(
        user_repo=user_repo,
        jwt_secret_key=settings.jwt_secret_key,
        jwt_expire_minutes=settings.jwt_expire_minutes,
    )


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


def get_media_service(
    storage: Annotated[MediaStorage, Depends(get_media_storage)],
) -> MediaService:
    """Provide MediaService wired with the active MediaStorage."""
    return MediaService(storage=storage)


def get_optional_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
) -> UserOut | None:
    """Resolve authenticated user when Bearer token is present, else return None for guests."""
    if credentials is None:
        return None
    return auth_service.get_user_from_token(credentials.credentials)


def require_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
) -> UserOut:
    """Require a valid Bearer token and return the authenticated user (401 if missing/invalid)."""
    if credentials is None:
        raise AuthenticationError("Debés iniciar sesión para continuar.")
    return auth_service.get_user_from_token(credentials.credentials)


def require_admin(
    current_user: Annotated[UserOut, Depends(require_current_user)],
) -> UserOut:
    """Require an authenticated user with the admin role (403 for customers)."""
    if current_user.role != UserRole.ADMIN:
        raise ForbiddenError("No tenés permisos de administrador para esta acción.")
    return current_user
