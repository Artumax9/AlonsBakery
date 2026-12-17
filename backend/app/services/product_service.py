import unicodedata
from decimal import Decimal

from app.core.exceptions import ProductNotFoundError
from app.repositories.base import ProductRecord, ProductRepository
from app.schemas.common import CATEGORY_LABELS, CATEGORY_ORDER, CurrencyCode, ProductCategory
from app.schemas.product import CategorySchema, ProductSchema


def normalize_search_text(text: str) -> str:
    """Fold case and strip combining accents so Spanish searches match effortlessly."""
    decomposed = unicodedata.normalize("NFKD", text)
    stripped = "".join(ch for ch in decomposed if not unicodedata.combining(ch))
    return stripped.casefold().strip()


def cents_to_decimal(cents: int) -> Decimal:
    """Convert integer minor units (centavos) to exact 2-decimal amount."""
    return (Decimal(cents) / Decimal(100)).quantize(Decimal("0.01"))


class ProductService:
    """Business logic for menu categories, product search, and product details."""

    def __init__(self, product_repo: ProductRepository) -> None:
        self._product_repo = product_repo

    def list_categories(self) -> list[CategorySchema]:
        products = self._product_repo.list_all()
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
    ) -> list[ProductSchema]:
        products = self._product_repo.list_all()
        normalized_query = normalize_search_text(search) if search else ""

        filtered: list[ProductSchema] = []
        for record in products:
            if category is not None and record.category != category.value:
                continue
            if available_only and not record.is_available:
                continue
            if normalized_query:
                haystack = normalize_search_text(f"{record.name} {record.description}")
                if normalized_query not in haystack:
                    continue
            filtered.append(self._record_to_schema(record))

        return filtered

    def get_product(self, product_id: str) -> ProductSchema:
        record = self._product_repo.get_by_id(product_id)
        if record is None:
            raise ProductNotFoundError(f"Producto no encontrado: {product_id}")
        return self._record_to_schema(record)

    @staticmethod
    def _record_to_schema(record: ProductRecord) -> ProductSchema:
        return ProductSchema(
            id=record.id,
            name=record.name,
            description=record.description,
            category=ProductCategory(record.category),
            price=cents_to_decimal(record.price_cents),
            currency=CurrencyCode(record.currency),
            image_url=record.image_url,
            is_available=record.is_available,
        )
