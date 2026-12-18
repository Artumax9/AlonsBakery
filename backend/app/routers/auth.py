from typing import Annotated

from fastapi import APIRouter, Depends, status

from app.core.dependencies import get_auth_service, require_current_user
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse, UserOut
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new customer account",
)
def register(
    payload: RegisterRequest,
    service: Annotated[AuthService, Depends(get_auth_service)],
) -> TokenResponse:
    """Create a new customer account and immediately return an access token."""
    return service.register(payload)


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Sign in with email and password",
)
def login(
    payload: LoginRequest,
    service: Annotated[AuthService, Depends(get_auth_service)],
) -> TokenResponse:
    """Authenticate an existing customer or admin account."""
    return service.login(payload)


@router.get("/me", response_model=UserOut, summary="Get current authenticated user")
def get_me(
    current_user: Annotated[UserOut, Depends(require_current_user)],
) -> UserOut:
    """Return profile details for the authenticated user."""
    return current_user
