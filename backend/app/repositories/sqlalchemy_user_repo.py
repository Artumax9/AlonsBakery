from sqlalchemy import select
from sqlalchemy.orm import Session, sessionmaker

from app.db.models import UserModel
from app.repositories.base import UserRecord


class SQLAlchemyUserRepository:
    """SQLAlchemy implementation of UserRepository (PostgreSQL & SQLite compatible)."""

    def __init__(self, session_factory: sessionmaker[Session]) -> None:
        self._session_factory = session_factory

    def get_by_id(self, user_id: str) -> UserRecord | None:
        with self._session_factory() as session:
            model = session.get(UserModel, user_id)
            return self._to_record(model) if model is not None else None

    def get_by_email(self, email: str) -> UserRecord | None:
        normalized = email.strip().lower()
        with self._session_factory() as session:
            model = session.scalar(select(UserModel).where(UserModel.email == normalized))
            return self._to_record(model) if model is not None else None

    def create(self, user: UserRecord) -> UserRecord:
        with self._session_factory() as session:
            model = UserModel(
                id=user.id,
                name=user.name,
                email=user.email,
                phone=user.phone,
                password_hash=user.password_hash,
                role=user.role,
                is_active=user.is_active,
                created_at=user.created_at,
            )
            session.add(model)
            session.commit()
            session.refresh(model)
            return self._to_record(model)

    @staticmethod
    def _to_record(model: UserModel) -> UserRecord:
        return UserRecord(
            id=model.id,
            name=model.name,
            email=model.email,
            phone=model.phone,
            password_hash=model.password_hash,
            role=model.role,
            is_active=model.is_active,
            created_at=model.created_at,
        )
