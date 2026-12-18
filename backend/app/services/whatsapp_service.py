import re
from decimal import Decimal
from urllib.parse import quote

from app.core.exceptions import ConfigurationError
from app.schemas.common import CurrencyCode
from app.schemas.order import OrderItemSchema


def format_ars_amount(amount: Decimal) -> str:
    """Format a Decimal amount in es-AR style (e.g., '$ 23.900,00')."""
    quantized = amount.quantize(Decimal("0.01"))
    us_formatted = f"{quantized:,.2f}"
    ar_formatted = us_formatted.replace(",", "_").replace(".", ",").replace("_", ".")
    return f"$ {ar_formatted}"


class WhatsAppService:
    """Builds Spanish WhatsApp order summaries and encoded wa.me URLs."""

    def __init__(self, store_name: str, store_phone: str) -> None:
        self._store_name = store_name
        self._store_phone = store_phone

    def build_whatsapp_url(self, message: str) -> str:
        """Build an encoded wa.me URL targeting the store's currently configured phone."""
        phone_digits = re.sub(r"\D", "", self._store_phone)
        if not phone_digits:
            raise ConfigurationError("El número de WhatsApp de la tienda no está configurado.")
        encoded = quote(message, safe="")
        return f"https://wa.me/{phone_digits}?text={encoded}"

    def build_order_handoff(
        self,
        *,
        order_id: str,
        customer_name: str,
        customer_phone: str,
        notes: str | None,
        items: list[OrderItemSchema],
        total: Decimal,
        currency: CurrencyCode,
    ) -> tuple[str, str]:
        lines = [
            f"¡Hola! Quiero confirmar mi pedido en {self._store_name}:",
            "",
            f"Pedido: #{order_id}",
            f"Cliente: {customer_name}",
            f"Teléfono: {customer_phone}",
            "",
            "Detalle:",
        ]
        for item in items:
            line_price = format_ars_amount(item.line_total)
            lines.append(f"- {item.quantity}x {item.product_name} ({line_price})")

        lines.append("")
        lines.append(f"Total ({currency.value}): {format_ars_amount(total)}")
        if notes:
            lines.append(f"Notas: {notes}")

        message = "\n".join(lines)
        url = self.build_whatsapp_url(message)
        return message, url
