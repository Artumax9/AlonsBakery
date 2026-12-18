from typing import Annotated

from fastapi import APIRouter, Depends, File, Query, UploadFile, status

from app.core.dependencies import (
    get_media_service,
    get_order_service,
    get_product_service,
    require_admin,
)
from app.schemas.auth import UserOut
from app.schemas.common import OrderStatus, PaginatedResponse, ProductCategory
from app.schemas.order import OrderResponse, OrderStatusUpdate
from app.schemas.product import (
    AdminProductSchema,
    ImageUploadResponse,
    ProductCreate,
    ProductUpdate,
)
from app.services.media_service import MediaService
from app.services.order_service import OrderService
from app.services.product_service import ProductService

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get(
    "/products",
    response_model=PaginatedResponse[AdminProductSchema],
    summary="List all products for admin",
)
def list_admin_products(
    _: Annotated[UserOut, Depends(require_admin)],
    service: Annotated[ProductService, Depends(get_product_service)],
    category: Annotated[ProductCategory | None, Query()] = None,
    search: Annotated[str | None, Query()] = None,
    include_deleted: Annotated[bool, Query()] = False,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
) -> PaginatedResponse[AdminProductSchema]:
    """Return paginated catalog products including unavailable and optionally soft-deleted items."""
    return service.list_admin_products(
        category=category,
        search=search,
        include_deleted=include_deleted,
        page=page,
        page_size=page_size,
    )


@router.post(
    "/products",
    response_model=AdminProductSchema,
    status_code=status.HTTP_201_CREATED,
    summary="Create a product or combo",
)
def create_product(
    payload: ProductCreate,
    _: Annotated[UserOut, Depends(require_admin)],
    service: Annotated[ProductService, Depends(get_product_service)],
) -> AdminProductSchema:
    """Create a new product or combo in the catalog."""
    return service.create_product(payload)


@router.patch(
    "/products/{product_id}",
    response_model=AdminProductSchema,
    summary="Update a product or combo",
)
def update_product(
    product_id: str,
    payload: ProductUpdate,
    _: Annotated[UserOut, Depends(require_admin)],
    service: Annotated[ProductService, Depends(get_product_service)],
) -> AdminProductSchema:
    """Partially update a product's details, ARS price, image URL, or availability."""
    return service.update_product(product_id, payload)


@router.delete(
    "/products/{product_id}",
    response_model=AdminProductSchema,
    summary="Soft-delete a product or combo",
)
def soft_delete_product(
    product_id: str,
    _: Annotated[UserOut, Depends(require_admin)],
    service: Annotated[ProductService, Depends(get_product_service)],
) -> AdminProductSchema:
    """Soft-delete a product so it disappears from the storefront while preserving order history."""
    return service.soft_delete_product(product_id)


@router.post(
    "/products/{product_id}/restore",
    response_model=AdminProductSchema,
    summary="Restore a soft-deleted product",
)
def restore_product(
    product_id: str,
    _: Annotated[UserOut, Depends(require_admin)],
    service: Annotated[ProductService, Depends(get_product_service)],
) -> AdminProductSchema:
    """Restore a previously soft-deleted product back to the catalog."""
    return service.restore_product(product_id)


@router.post(
    "/uploads/product-image",
    response_model=ImageUploadResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload a product image",
)
async def upload_product_image(
    _: Annotated[UserOut, Depends(require_admin)],
    media_service: Annotated[MediaService, Depends(get_media_service)],
    file: Annotated[UploadFile, File(description="JPG, PNG, or WebP image (max 5 MB)")],
) -> ImageUploadResponse:
    """Validate and save an uploaded product photo via the configured MediaStorage."""
    content = await file.read()
    image_url = media_service.upload_product_image(content=content)
    return ImageUploadResponse(image_url=image_url)


@router.get(
    "/orders",
    response_model=PaginatedResponse[OrderResponse],
    summary="List customer orders for admin",
)
def list_admin_orders(
    _: Annotated[UserOut, Depends(require_admin)],
    service: Annotated[OrderService, Depends(get_order_service)],
    order_status: Annotated[OrderStatus | None, Query(alias="status")] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
) -> PaginatedResponse[OrderResponse]:
    """Return paginated customer orders sorted newest-first."""
    return service.list_orders(status=order_status, page=page, page_size=page_size)


@router.patch(
    "/orders/{order_id}/status",
    response_model=OrderResponse,
    summary="Update an order status",
)
def update_order_status(
    order_id: str,
    payload: OrderStatusUpdate,
    _: Annotated[UserOut, Depends(require_admin)],
    service: Annotated[OrderService, Depends(get_order_service)],
) -> OrderResponse:
    """Advance or finalize an order's fulfillment status."""
    return service.update_order_status(order_id, payload.status)
