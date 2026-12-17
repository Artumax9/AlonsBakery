from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import Settings, get_settings
from app.core.exceptions import register_exception_handlers
from app.repositories.sqlite_db import SQLiteDatabase
from app.routers import health, orders, products


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Ensure SQLite schema and seed catalog are initialized on startup."""
    db: SQLiteDatabase = app.state.db
    db.initialize()
    db.seed_products()
    yield


def create_app(settings: Settings | None = None) -> FastAPI:
    """Create and configure the FastAPI application."""
    app_settings = settings or get_settings()
    db = SQLiteDatabase(app_settings.database_url)
    db.initialize()
    db.seed_products()

    app = FastAPI(
        title=f"{app_settings.store_name} API",
        description=(
            "Storefront API for Alon's Bakery — Venezuelan food, desserts, drinks, and combos."
        ),
        version="0.1.0",
        lifespan=lifespan,
    )
    app.state.settings = app_settings
    app.state.db = db

    app.add_middleware(
        CORSMiddleware,
        allow_origins=app_settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_exception_handlers(app)
    app.include_router(health.router, prefix="/api/v1")
    app.include_router(products.router, prefix="/api/v1")
    app.include_router(orders.router, prefix="/api/v1")

    return app


app = create_app()
