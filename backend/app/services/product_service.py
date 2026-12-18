import math
import re
import unicodedata
from datetime import datetime, timezone
from decimal import Decimal

from app.core.exceptions import ConflictError, ProductNotFoundError
from app.repositories.base import ProductRecord, ProductRepository
from app.schemas.common import (
    CATEGORY_LABELS,
    CATEGORY_ORDER,
    CurrencyCode,
    PaginatedResponse,
    ProductCategory,
)
from app.schemas.product import (
    AdminProductSchema,
    CategorySchema,
    ProductCreate,
    ProductSchema,
    ProductUpdate,
)


def normalize_search_text(text: str) -> str:
    """Fold case and strip combining accents so Spanish searches match effortlessly."""
    decomposed = unicodedata.normalize("NFKD", text)
    stripped = "".join(ch for ch in decomposed if not unicodedata.combining(ch))
    return stripped.casefold().strip()


def slugify_product_name(name: str) -> str:
    """Generate a URL-friendly slug ID from a product name."""
    normalized = normalize_search_text(name)
    slug = re.sub(r"[^a-z0-9]+", "-", normalized).strip("-")
    return slug or "producto"


def cents_to_decimal(cents: int) -> Decimal:
    """Convert integer minor units (centavos) to exact 2-decimal amount."""
    return (Decimal(cents) / Decimal(100)).quantize(Decimal("0.01"))


def decimal_to_cents(amount: Decimal) -> int:
    """Convert a Decimal monetary amount to integer minor units (centavos)."""
    return int((amount.quantize(Decimal("0.01")) * 100).to_integral_value())


class ProductService:
    """Business logic for menu categories, product search, pagination, and admin catalog CRUD."""

    def __init__(self, product_repo: ProductRepository) -> None:
        self._product_repo = product_repo

    def list_categories(self) -> list[CategorySchema]:
        products = self._product_repo.list_all(include_deleted=False)
        counts: dict[str, int] = {category.value: 0 for category in CATEGORY_ORDER}
        for product in products:
            if product.category in counts:
                counts[product.category] += 1

        return [
            CategorySchema(
                id=category,
                label=CATEGORY_LABELS[category],
                product_count=counts[category.value],
            )
            for category in CATEGORY_ORDER
        ]

    def list_products(
        self,
        *,
        category: ProductCategory | None = None,
        search: str | None = None,
        available_only: bool = False,
        page: int = 1,
        page_size: int = 20,
    ) -> PaginatedResponse[ProductSchema]:
        filtered = self._filter_products(
            self._product_repo.list_all(include_deleted=False),
            category=category,
            search=search,
            available_only=available_only,
        )
        return self._paginate(
            [self._record_to_schema(item) for item in filtered],
            page=page,
            page_size=page_size,
        )

    def list_admin_products(
        self,
        *,
        category: ProductCategory | None = None,
        search: str | None = None,
        include_deleted: bool = False,
        page: int = 1,
        page_size: int = 20,
    ) -> PaginatedResponse[AdminProductSchema]:
        filtered = self._filter_products(
            self._product_repo.list_all(include_deleted=include_deleted),
            category=category,
            search=search,
            available_only=False,
        )
        return self._paginate(
            [self._record_to_admin_schema(item) for item in filtered],
            page=page,
            page_size=page_size,
        )

    def get_product(self, product_id: str) -> ProductSchema:
        record = self._product_repo.get_by_id(product_id, include_deleted=False)
        if record is None:
            raise ProductNotFoundError(f"Producto no encontrado: {product_id}")
        return self._record_to_schema(record)

    def create_product(self, payload: ProductCreate) -> AdminProductSchema:
        if payload.id:
            product_id = slugify_product_name(payload.id)
            if self._product_repo.get_by_id(product_id, include_deleted=True) is not None:
                raise ConflictError(f"Ya existe un producto con el identificador: {product_id}")
        else:
            base_slug = slugify_product_name(payload.name)
            product_id = base_slug
            suffix = 2
            while self._product_repo.get_by_id(product_id, include_deleted=True) is not None:
                product_id = f"{base_slug}-{suffix}"
                suffix += 1

        existing_count = len(self._product_repo.list_all(include_deleted=True))
        gallery = tuple(payload.images or ([payload.image_url] if payload.image_url else []))
        record = ProductRecord(
            id=product_id,
            name=payload.name,
            description=payload.description,
            category=payload.category.value,
            price_cents=decimal_to_cents(payload.price),
            currency=CurrencyCode.ARS.value,
            image_url=gallery[0],
            is_available=payload.is_available,
            sort_order=existing_count + 1,
            deleted_at=None,
            images=gallery,
        )
        created = self._product_repo.create(record)
        return self._record_to_admin_schema(created)

    def update_product(self, product_id: str, payload: ProductUpdate) -> AdminProductSchema:
        existing = self._product_repo.get_by_id(product_id, include_deleted=True)
        if existing is None:
            raise ProductNotFoundError(f"Producto no encontrado: {product_id}")

        existing_gallery = existing.images or (existing.image_url,)
        if payload.images is not None:
            new_gallery = tuple(payload.images)
        elif payload.image_url is not None:
            new_gallery = (payload.image_url, *existing_gallery[1:])
        else:
            new_gallery = existing_gallery

        updated_record = ProductRecord(
            id=existing.id,
            name=payload.name if payload.name is not None else existing.name,
            description=(
                payload.description if payload.description is not None else existing.description
            ),
            category=payload.category.value if payload.category is not None else existing.category,
            price_cents=(
                decimal_to_cents(payload.price)
                if payload.price is not None
                else existing.price_cents
            ),
            currency=existing.currency,
            image_url=new_gallery[0],
            is_available=(
                payload.is_available if payload.is_available is not None else existing.is_available
            ),
            sort_order=existing.sort_order,
            deleted_at=existing.deleted_at,
            images=new_gallery,
        )
        stored = self._product_repo.update(updated_record)
        return self._record_to_admin_schema(stored)

    def soft_delete_product(self, product_id: str) -> AdminProductSchema:
        existing = self._product_repo.get_by_id(product_id, include_deleted=True)
        if existing is None:
            raise ProductNotFoundError(f"Producto no encontrado: {product_id}")

        deleted_record = ProductRecord(
            id=existing.id,
            name=existing.name,
            description=existing.description,
            category=existing.category,
            price_cents=existing.price_cents,
            currency=existing.currency,
            image_url=existing.image_url,
            is_available=existing.is_available,
            sort_order=existing.sort_order,
            deleted_at=existing.deleted_at or datetime.now(timezone.utc),
            images=existing.images or (existing.image_url,),
        )
        stored = self._product_repo.update(deleted_record)
        return self._record_to_admin_schema(stored)

    def restore_product(self, product_id: str) -> AdminProductSchema:
        existing = self._product_repo.get_by_id(product_id, include_deleted=True)
        if existing is None:
            raise ProductNotFoundError(f"Producto no encontrado: {product_id}")

        restored_record = ProductRecord(
            id=existing.id,
            name=existing.name,
            description=existing.description,
            category=existing.category,
            price_cents=existing.price_cents,
            currency=existing.currency,
            image_url=existing.image_url,
            is_available=existing.is_available,
            sort_order=existing.sort_order,
            deleted_at=None,
            images=existing.images or (existing.image_url,),
        )
        stored = self._product_repo.update(restored_record)
        return self._record_to_admin_schema(stored)

    @staticmethod
    def _filter_products(
        products: list[ProductRecord],
        *,
        category: ProductCategory | None,
        search: str | None,
        available_only: bool,
    ) -> list[ProductRecord]:
        normalized_query = normalize_search_text(search) if search else ""
        filtered: list[ProductRecord] = []
        for record in products:
            if category is not None and record.category != category.value:
                continue
            if available_only and not record.is_available:
                continue
            if normalized_query:
                haystack = normalize_search_text(f"{record.name} {record.description}")
                if normalized_query not in haystack:
                    continue
            filtered.append(record)
        return filtered

    @staticmethod
    def _paginate(
        items: list,
        *,
        page: int,
        page_size: int,
    ) -> PaginatedResponse:
        total = len(items)
        total_pages = max(1, math.ceil(total / page_size))
        start = (page - 1) * page_size
        end = start + page_size
        return PaginatedResponse(
            items=items[start:end],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    @staticmethod
    def _record_to_schema(record: ProductRecord) -> ProductSchema:
        gallery = list(record.images) if record.images else [record.image_url]
        return ProductSchema(
            id=record.id,
            name=record.name,
            description=record.description,
            category=ProductCategory(record.category),
            price=cents_to_decimal(record.price_cents),
            currency=CurrencyCode(record.currency),
            image_url=gallery[0],
            images=gallery,
            is_available=record.is_available,
        )

    @staticmethod
    def _record_to_admin_schema(record: ProductRecord) -> AdminProductSchema:
        gallery = list(record.images) if record.images else [record.image_url]
        return AdminProductSchema(
            id=record.id,
            name=record.name,
            description=record.description,
            category=ProductCategory(record.category),
            price=cents_to_decimal(record.price_cents),
            currency=CurrencyCode(record.currency),
            image_url=gallery[0],
            images=gallery,
            is_available=record.is_available,
            deleted_at=record.deleted_at,
        )
