from decimal import Decimal
from urllib.parse import parse_qs, urlparse

import pytest

from app.core.exceptions import ConfigurationError
from app.schemas.common import CurrencyCode
from app.schemas.order import OrderItemSchema
from app.services.whatsapp_service import WhatsAppService


def test_build_order_message_and_url_formats_spanish_ars_summary() -> None:
    service = WhatsAppService(store_name="Alon's Bakery", store_phone="+54 9 11 5555-0000")
    items = [
        OrderItemSchema(
            product_id="combo-desayuno-cachitos",
            product_name="Combo 2 Cachitos + Papelón con Limón",
            unit_price=Decimal("8900.00"),
            quantity=1,
            line_total=Decimal("8900.00"),
        ),
        OrderItemSchema(
            product_id="tequenos-queso-6",
            product_name="Tequeños de Queso Blanco (6 uds)",
            unit_price=Decimal("7500.00"),
            quantity=2,
            line_total=Decimal("15000.00"),
        ),
    ]

    message, url = service.build_order_handoff(
        order_id="AB-20261217-0001",
        customer_name="María Peña",
        customer_phone="+54 9 11 4444-3333",
        notes="Sin pasas y retiro a las 18hs",
        items=items,
        total=Decimal("23900.00"),
        currency=CurrencyCode.ARS,
    )

    assert "AB-20261217-0001" in message
    assert "María Peña" in message
    assert "+54 9 11 4444-3333" in message
    assert "Sin pasas y retiro a las 18hs" in message
    assert "1x Combo 2 Cachitos + Papelón con Limón" in message
    assert "2x Tequeños de Queso Blanco (6 uds)" in message
    assert "23.900,00" in message

    parsed = urlparse(url)
    assert parsed.scheme == "https"
    assert parsed.netloc == "wa.me"
    assert parsed.path == "/5491155550000"
    query_params = parse_qs(parsed.query)
    assert query_params["text"] == [message]


def test_whatsapp_service_raises_when_store_phone_missing() -> None:
    service = WhatsAppService(store_name="Alon's Bakery", store_phone="   ")

    with pytest.raises(ConfigurationError):
        service.build_order_handoff(
            order_id="AB-20261217-0001",
            customer_name="Ana",
            customer_phone="1155551234",
            notes=None,
            items=[],
            total=Decimal("6500.00"),
            currency=CurrencyCode.ARS,
        )
