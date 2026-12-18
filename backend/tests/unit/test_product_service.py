from decimal import Decimal

import pytest

from app.core.exceptions import ProductNotFoundError
from app.repositories.base import ProductRecord
from app.schemas.common import ProductCategory
from app.services.product_service import ProductService


class FakeProductRepository:
    def __init__(self, records: list[ProductRecord]) -> None:
        self._records = records

    def list_all(self, *, include_deleted: bool = False) -> list[ProductRecord]:
        if include_deleted:
            return list(self._records)
        return [item for item in self._records if item.deleted_at is None]

    def get_by_id(
        self,
        product_id: str,
        *,
        include_deleted: bool = False,
    ) -> ProductRecord | None:
        item = next((p for p in self._records if p.id == product_id), None)
        if item is None:
            return None
        if not include_deleted and item.deleted_at is not None:
            return None
        return item

    def create(self, record: ProductRecord) -> ProductRecord:
        self._records.append(record)
        return record

    def update(self, record: ProductRecord) -> ProductRecord:
        self._records = [record if p.id == record.id else p for p in self._records]
        return record


def _sample_records() -> list[ProductRecord]:
    return [
        ProductRecord(
            id="quesillo-tradicional",
            name="Quesillo Tradicional",
            description="Clásico quesillo venezolano con caramelo.",
            category="desserts",
            price_cents=650000,
            currency="ARS",
            image_url="/images/products/quesillo-tradicional.svg",
            is_available=True,
            sort_order=1,
        ),
        ProductRecord(
            id="torta-marquesa-chocolate",
            name="Marquesa de Chocolate",
            description="Capas de galleta y chocolate oscuro.",
            category="desserts",
            price_cents=690000,
            currency="ARS",
            image_url="/images/products/torta-marquesa-chocolate.svg",
            is_available=False,
            sort_order=2,
        ),
        ProductRecord(
            id="tequenos-queso-6",
            name="Tequeños de Queso Blanco (6 uds)",
            description="Palitos crocantes rellenos con queso blanco.",
            category="savory",
            price_cents=750000,
            currency="ARS",
            image_url="/images/products/tequenos-queso-6.svg",
            is_available=True,
            sort_order=3,
        ),
        ProductRecord(
            id="papelon-con-limon",
            name="Papelón con Limón (500 ml)",
            description="Bebida refrescante de caña y limón.",
            category="drinks",
            price_cents=350000,
            currency="ARS",
            image_url="/images/products/papelon-con-limon.svg",
            is_available=True,
            sort_order=4,
        ),
        ProductRecord(
            id="combo-desayuno-cachitos",
            name="Combo 2 Cachitos + Papelón con Limón",
            description="Dos cachitos de jamón y un papelón con limón.",
            category="combos",
            price_cents=890000,
            currency="ARS",
            image_url="/images/products/combo-desayuno-cachitos.svg",
            is_available=True,
            sort_order=5,
        ),
    ]


def test_list_categories_returns_all_four_in_order_with_counts() -> None:
    service = ProductService(FakeProductRepository(_sample_records()))

    categories = service.list_categories()

    assert [(c.id, c.label, c.product_count) for c in categories] == [
        (ProductCategory.DESSERTS, "Postres", 2),
        (ProductCategory.SAVORY, "Salados", 1),
        (ProductCategory.DRINKS, "Bebidas", 1),
        (ProductCategory.COMBOS, "Combos", 1),
    ]


def test_list_products_filters_by_category() -> None:
    service = ProductService(FakeProductRepository(_sample_records()))

    result = service.list_products(category=ProductCategory.COMBOS)

    assert result.total == 1
    assert result.items[0].id == "combo-desayuno-cachitos"
    assert result.items[0].price == Decimal("8900.00")


def test_list_products_searches_case_and_accent_insensitively() -> None:
    service = ProductService(FakeProductRepository(_sample_records()))

    tequenos = service.list_products(search="tequenos").items
    jamon = service.list_products(search="JAMON").items
    papelon = service.list_products(search="papelon").items

    assert [p.id for p in tequenos] == ["tequenos-queso-6"]
    assert [p.id for p in jamon] == ["combo-desayuno-cachitos"]
    assert {p.id for p in papelon} == {"papelon-con-limon", "combo-desayuno-cachitos"}


def test_list_products_combines_category_search_and_available_only() -> None:
    service = ProductService(FakeProductRepository(_sample_records()))

    desserts_available = service.list_products(
        category=ProductCategory.DESSERTS,
        available_only=True,
    ).items
    combo_papelon = service.list_products(
        category=ProductCategory.COMBOS,
        search="papelon",
    ).items

    assert [p.id for p in desserts_available] == ["quesillo-tradicional"]
    assert [p.id for p in combo_papelon] == ["combo-desayuno-cachitos"]


def test_get_product_returns_item_or_raises_not_found() -> None:
    service = ProductService(FakeProductRepository(_sample_records()))

    product = service.get_product("quesillo-tradicional")
    assert product.name == "Quesillo Tradicional"
    assert product.price == Decimal("6500.00")

    with pytest.raises(ProductNotFoundError):
        service.get_product("does-not-exist")
