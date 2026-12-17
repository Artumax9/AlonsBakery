from typing import Annotated

from fastapi import APIRouter, Depends, status

from app.core.dependencies import get_order_service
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
) -> OrderResponse:
    """Validate items, compute ARS totals, persist the order, and build the WhatsApp link."""
    return service.create_order(payload)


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
