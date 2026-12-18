from datetime import datetime, timezone
from uuid import uuid4

from app.core.exceptions import AuthenticationError, ConflictError
from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)
from app.repositories.base import UserRecord, UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse, UserOut
from app.schemas.common import UserRole


class AuthService:
    """Business logic for user registration, login, and token verification."""

    def __init__(
        self,
        *,
        user_repo: UserRepository,
        jwt_secret_key: str,
        jwt_expire_minutes: int,
    ) -> None:
        self._user_repo = user_repo
        self._jwt_secret_key = jwt_secret_key
        self._jwt_expire_minutes = jwt_expire_minutes

    def register(self, payload: RegisterRequest) -> TokenResponse:
        existing = self._user_repo.get_by_email(str(payload.email))
        if existing is not None:
            raise ConflictError("Ya existe una cuenta registrada con ese correo electrónico.")

        record = UserRecord(
            id=str(uuid4()),
            name=payload.name,
            email=str(payload.email),
            phone=payload.phone,
            password_hash=hash_password(payload.password),
            role=UserRole.CUSTOMER.value,
            is_active=True,
            created_at=datetime.now(timezone.utc),
        )
        created = self._user_repo.create(record)
        return self._build_token_response(created)

    def login(self, payload: LoginRequest) -> TokenResponse:
        user = self._user_repo.get_by_email(str(payload.email))
        if user is None or not user.is_active:
            raise AuthenticationError("Correo o contraseña incorrectos.")
        if not verify_password(payload.password, user.password_hash):
            raise AuthenticationError("Correo o contraseña incorrectos.")
        return self._build_token_response(user)

    def get_user_from_token(self, token: str) -> UserOut:
        claims = decode_access_token(token, self._jwt_secret_key)
        user_id = str(claims["sub"])
        user = self._user_repo.get_by_id(user_id)
        if user is None or not user.is_active:
            raise AuthenticationError("Tu sesión ya no es válida.")
        return self._to_schema(user)

    def _build_token_response(self, user: UserRecord) -> TokenResponse:
        token = create_access_token(
            subject=user.id,
            role=user.role,
            secret_key=self._jwt_secret_key,
            expire_minutes=self._jwt_expire_minutes,
        )
        return TokenResponse(access_token=token, user=self._to_schema(user))

    @staticmethod
    def _to_schema(record: UserRecord) -> UserOut:
        return UserOut(
            id=record.id,
            name=record.name,
            email=record.email,
            phone=record.phone,
            role=UserRole(record.role),
            created_at=record.created_at,
        )
