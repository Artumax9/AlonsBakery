from typing import Annotated

from fastapi import APIRouter, Depends, Query, status

from app.core.dependencies import (
    get_optional_current_user,
    get_order_service,
    require_current_user,
)
from app.schemas.auth import UserOut
from app.schemas.common import OrderStatus, PaginatedResponse
from app.schemas.order import OrderCreate, OrderResponse
from app.services.order_service import OrderService

router = APIRouter(tags=["Orders"])


@router.post(
    "/orders",
    response_model=OrderResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create manual WhatsApp order",
)
def create_order(
    payload: OrderCreate,
    service: Annotated[OrderService, Depends(get_order_service)],
    current_user: Annotated[UserOut | None, Depends(get_optional_current_user)],
) -> OrderResponse:
    """Validate items, compute ARS totals, persist the order, and build the WhatsApp link."""
    return service.create_order(payload, user_id=current_user.id if current_user else None)


@router.get(
    "/orders/me",
    response_model=PaginatedResponse[OrderResponse],
    summary="List authenticated customer orders",
)
def list_my_orders(
    current_user: Annotated[UserOut, Depends(require_current_user)],
    service: Annotated[OrderService, Depends(get_order_service)],
    order_status: Annotated[OrderStatus | None, Query(alias="status")] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
) -> PaginatedResponse[OrderResponse]:
    """Return paginated orders belonging exclusively to the signed-in user."""
    return service.list_orders(
        status=order_status,
        user_id=current_user.id,
        page=page,
        page_size=page_size,
    )


@router.post(
    "/orders/{order_id}/cancel",
    response_model=OrderResponse,
    summary="Cancel own pending WhatsApp order",
)
def cancel_my_order(
    order_id: str,
    current_user: Annotated[UserOut, Depends(require_current_user)],
    service: Annotated[OrderService, Depends(get_order_service)],
) -> OrderResponse:
    """Allow an authenticated customer to cancel their own pending WhatsApp order."""
    return service.cancel_own_order(order_id, user_id=current_user.id)


@router.get(
    "/orders/{order_id}",
    response_model=OrderResponse,
    summary="Get order by Order ID",
)
def get_order(
    order_id: str,
    service: Annotated[OrderService, Depends(get_order_service)],
) -> OrderResponse:
    """Return a previously created order by its human-readable Order ID."""
    return service.get_order(order_id)
