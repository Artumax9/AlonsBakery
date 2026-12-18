from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.core.dependencies import get_product_service
from app.schemas.common import PaginatedResponse, ProductCategory
from app.schemas.product import CategorySchema, ProductSchema
from app.services.product_service import ProductService

router = APIRouter(tags=["Catalog"])


@router.get("/categories", response_model=list[CategorySchema], summary="List menu categories")
def list_categories(
    service: Annotated[ProductService, Depends(get_product_service)],
) -> list[CategorySchema]:
    """Return all menu categories with Spanish display labels and active product counts."""
    return service.list_categories()


@router.get(
    "/products",
    response_model=PaginatedResponse[ProductSchema],
    summary="List menu products (paginated)",
)
def list_products(
    service: Annotated[ProductService, Depends(get_product_service)],
    category: Annotated[ProductCategory | None, Query(description="Filter by category")] = None,
    search: Annotated[
        str | None,
        Query(description="Accent-insensitive search across name and description"),
    ] = None,
    available_only: Annotated[
        bool,
        Query(description="When true, exclude sold-out products"),
    ] = False,
    page: Annotated[int, Query(ge=1, description="Page number (1-indexed)")] = 1,
    page_size: Annotated[int, Query(ge=1, le=100, description="Items per page")] = 20,
) -> PaginatedResponse[ProductSchema]:
    """List active products and combos with filtering, accent-insensitive search, and pagination."""
    return service.list_products(
        category=category,
        search=search,
        available_only=available_only,
        page=page,
        page_size=page_size,
    )


@router.get(
    "/products/{product_id}",
    response_model=ProductSchema,
    summary="Get product detail",
)
def get_product(
    product_id: str,
    service: Annotated[ProductService, Depends(get_product_service)],
) -> ProductSchema:
    """Return full details for a single active product or combo."""
    return service.get_product(product_id)
