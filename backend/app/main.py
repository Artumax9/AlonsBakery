from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import Settings, get_settings
from app.core.exceptions import register_exception_handlers
from app.db.session import DatabaseManager
from app.routers import admin, auth, health, orders, products
from app.storage.local_storage import LocalMediaStorage


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Ensure schema, seed catalog, and admin bootstrap run on startup."""
    db: DatabaseManager = app.state.db
    app_settings: Settings = app.state.settings
    db.create_tables()
    db.seed_products()
    db.bootstrap_admin(app_settings)
    yield
    db.dispose()


def create_app(settings: Settings | None = None) -> FastAPI:
    """Create and configure the FastAPI application."""
    app_settings = settings or get_settings()
    db = DatabaseManager(app_settings.database_url)
    media_storage = LocalMediaStorage(app_settings.upload_dir)

    app = FastAPI(
        title=f"{app_settings.store_name} API",
        description=(
            "Storefront API for Alon's Bakery — Venezuelan food, desserts, drinks, and combos."
        ),
        version="0.2.0",
        lifespan=lifespan,
    )
    app.state.settings = app_settings
    app.state.db = db
    app.state.media_storage = media_storage

    app.add_middleware(
        CORSMiddleware,
        allow_origins=app_settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_exception_handlers(app)
    app.include_router(health.router, prefix="/api/v1")
    app.include_router(auth.router, prefix="/api/v1")
    app.include_router(products.router, prefix="/api/v1")
    app.include_router(orders.router, prefix="/api/v1")
    app.include_router(admin.router, prefix="/api/v1")

    app.mount("/uploads", StaticFiles(directory=str(media_storage.root_dir)), name="uploads")

    return app


app = create_app()
