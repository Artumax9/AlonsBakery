from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from sqlalchemy import Engine, create_engine, event, select
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import Settings
from app.core.security import hash_password
from app.db.base import Base
from app.db.models import ProductImageModel, ProductModel, UserModel
from app.repositories.seed_data import SEED_PRODUCTS


def normalize_database_url(database_url: str) -> str:
    """Normalize postgres:// URLs and ensure local SQLite parent directories exist."""
    if database_url.startswith("postgres://"):
        return database_url.replace("postgres://", "postgresql+psycopg://", 1)
    if database_url.startswith("postgresql://"):
        return database_url.replace("postgresql://", "postgresql+psycopg://", 1)
    if database_url.startswith("sqlite:///"):
        raw = database_url[len("sqlite:///") :]
        if raw and raw != ":memory:":
            Path(raw).parent.mkdir(parents=True, exist_ok=True)
    return database_url


class DatabaseManager:
    """Manages SQLAlchemy Engine, Session factory, schema bootstrap, and seeding."""

    def __init__(self, database_url: str) -> None:
        normalized = normalize_database_url(database_url)
        connect_args: dict[str, object] = {}
        if normalized.startswith("sqlite"):
            connect_args["check_same_thread"] = False

        self.engine: Engine = create_engine(
            normalized,
            future=True,
            pool_pre_ping=True,
            connect_args=connect_args,
        )

        if normalized.startswith("sqlite"):

            @event.listens_for(self.engine, "connect")
            def _enable_sqlite_fk(dbapi_connection: object, _: object) -> None:
                cursor = dbapi_connection.cursor()  # type: ignore[attr-defined]
                cursor.execute("PRAGMA foreign_keys=ON")
                cursor.close()

        self.session_factory: sessionmaker[Session] = sessionmaker(
            bind=self.engine,
            autoflush=False,
            autocommit=False,
            expire_on_commit=False,
        )

    def create_tables(self) -> None:
        """Create tables if they do not exist (tests/dev convenience; Alembic manages prod)."""
        Base.metadata.create_all(bind=self.engine)

    def seed_products(self) -> None:
        """Seed the initial 13 Venezuelan products idempotently (never overwrites admin edits)."""
        now = datetime.now(timezone.utc)
        with self.session_factory() as session:
            existing_ids = set(session.scalars(select(ProductModel.id)).all())
            for item in SEED_PRODUCTS:
                if item.id in existing_ids:
                    continue
                session.add(
                    ProductModel(
                        id=item.id,
                        name=item.name,
                        description=item.description,
                        category=item.category,
                        price_cents=item.price_cents,
                        currency=item.currency,
                        image_url=item.image_url,
                        is_available=item.is_available,
                        sort_order=item.sort_order,
                        deleted_at=None,
                        created_at=now,
                        updated_at=now,
                        images=[
                            ProductImageModel(
                                image_url=item.image_url,
                                position=0,
                                created_at=now,
                            )
                        ],
                    )
                )
            session.commit()

    def bootstrap_admin(self, settings: Settings) -> None:
        """Ensure the configured admin user exists idempotently without overwriting edits."""
        email = settings.admin_email.strip().lower()
        password = settings.admin_password.strip()
        if not email or not password:
            return

        with self.session_factory() as session:
            existing = session.scalar(select(UserModel).where(UserModel.email == email))
            if existing is not None:
                return
            session.add(
                UserModel(
                    id=str(uuid4()),
                    name=settings.admin_name.strip() or "Administrador",
                    email=email,
                    phone=None,
                    password_hash=hash_password(password),
                    role="admin",
                    is_active=True,
                    created_at=datetime.now(timezone.utc),
                )
            )
            session.commit()

    def dispose(self) -> None:
        """Close pooled connections cleanly."""
        self.engine.dispose()
