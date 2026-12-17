from app.repositories.base import ProductRecord

SEED_PRODUCTS: tuple[ProductRecord, ...] = (
    # Postres (desserts) — 4 items (includes 1 unavailable for sold-out demo)
    ProductRecord(
        id="quesillo-tradicional",
        name="Quesillo Tradicional",
        description=(
            "Clásico quesillo venezolano de leche condensada con caramelo artesanal, "
            "suave y cremoso. Porción individual generosa."
        ),
        category="desserts",
        price_cents=650000,
        currency="ARS",
        image_url="/images/products/quesillo-tradicional.svg",
        is_available=True,
        sort_order=1,
    ),
    ProductRecord(
        id="torta-tres-leches",
        name="Torta Tres Leches",
        description=(
            "Bizcochuelo esponjoso bañado en mezcla de tres leches y coronado con "
            "merengue italiano flameado y un toque de canela."
        ),
        category="desserts",
        price_cents=720000,
        currency="ARS",
        image_url="/images/products/torta-tres-leches.svg",
        is_available=True,
        sort_order=2,
    ),
    ProductRecord(
        id="golfeados-con-queso",
        name="Golfeados con Queso de Mano (2 uds)",
        description=(
            "Dos roles dulces venezolanos horneados con papelón y anís dulce, "
            "servidos tibios con abundante queso de mano."
        ),
        category="desserts",
        price_cents=680000,
        currency="ARS",
        image_url="/images/products/golfeados-con-queso.svg",
        is_available=True,
        sort_order=3,
    ),
    ProductRecord(
        id="torta-marquesa-chocolate",
        name="Marquesa de Chocolate",
        description=(
            "Capas de galleta María humedecidas en leche y crema de chocolate oscuro "
            "venezolano. Edición semanal por encargo."
        ),
        category="desserts",
        price_cents=690000,
        currency="ARS",
        image_url="/images/products/torta-marquesa-chocolate.svg",
        is_available=False,
        sort_order=4,
    ),
    # Salados (savory) — 3 items
    ProductRecord(
        id="tequenos-queso-6",
        name="Tequeños de Queso Blanco (6 uds)",
        description=(
            "Seis palitos crocantes de masa artesanal rellenos con queso blanco "
            "semiduro venezolano, ideales para compartir."
        ),
        category="savory",
        price_cents=750000,
        currency="ARS",
        image_url="/images/products/tequenos-queso-6.svg",
        is_available=True,
        sort_order=5,
    ),
    ProductRecord(
        id="cachitos-jamon-2",
        name="Cachitos de Jamón (2 uds)",
        description=(
            "Dos panecillos venezolanos de masa suave y ligeramente dulce rellenos "
            "con abundante jamón cocido y un toque de panceta ahumada."
        ),
        category="savory",
        price_cents=640000,
        currency="ARS",
        image_url="/images/products/cachitos-jamon-2.svg",
        is_available=True,
        sort_order=6,
    ),
    ProductRecord(
        id="pan-de-jamon-entero",
        name="Pan de Jamón Tradicional",
        description=(
            "Pan artesanal venezolano relleno de jamón ahumado, panceta, aceitunas "
            "verdes y pasas. Aproximadamente 1 kg, ideal para compartir."
        ),
        category="savory",
        price_cents=2200000,
        currency="ARS",
        image_url="/images/products/pan-de-jamon-entero.svg",
        is_available=True,
        sort_order=7,
    ),
    # Bebidas (drinks) — 3 items
    ProductRecord(
        id="papelon-con-limon",
        name="Papelón con Limón (500 ml)",
        description=(
            "Refrescante bebida tradicional preparada con caña de azúcar artesanal "
            "(papelón) y jugo de limones recién exprimidos."
        ),
        category="drinks",
        price_cents=350000,
        currency="ARS",
        image_url="/images/products/papelon-con-limon.svg",
        is_available=True,
        sort_order=8,
    ),
    ProductRecord(
        id="chicha-venezolana",
        name="Chicha Venezolana Cremosa (400 ml)",
        description=(
            "Bebida dulce y espesa a base de arroz y leche, terminada con leche "
            "condensada y canela molida."
        ),
        category="drinks",
        price_cents=450000,
        currency="ARS",
        image_url="/images/products/chicha-venezolana.svg",
        is_available=True,
        sort_order=9,
    ),
    ProductRecord(
        id="malta-fria",
        name="Malta Bien Fría (355 ml)",
        description=(
            "Clásica bebida de malta venezolana sin alcohol, dulce y espumosa, "
            "el acompañamiento perfecto para cachitos y tequeños."
        ),
        category="drinks",
        price_cents=320000,
        currency="ARS",
        image_url="/images/products/malta-fria.svg",
        is_available=True,
        sort_order=10,
    ),
    # Combos (combos) — 3 items
    ProductRecord(
        id="combo-desayuno-cachitos",
        name="Combo 2 Cachitos + Papelón con Limón",
        description=(
            "Incluye 2 cachitos de jamón recién horneados y 1 papelón con limón "
            "de 500 ml (o malta bien fría, indicalo en las notas)."
        ),
        category="combos",
        price_cents=890000,
        currency="ARS",
        image_url="/images/products/combo-desayuno-cachitos.svg",
        is_available=True,
        sort_order=11,
    ),
    ProductRecord(
        id="combo-navideno-panes",
        name="Combo 2 Panes de Jamón",
        description=(
            "Dos panes de jamón tradicionales de 1 kg cada uno a precio especial "
            "para reuniones familiares o celebraciones."
        ),
        category="combos",
        price_cents=4000000,
        currency="ARS",
        image_url="/images/products/combo-navideno-panes.svg",
        is_available=True,
        sort_order=12,
    ),
    ProductRecord(
        id="combo-dulce-quesillo-bebidas",
        name="Combo Torta Quesillo Entera + 2 Bebidas",
        description=(
            "Un quesillo entero familiar (8 a 10 porciones) acompañado de 2 bebidas "
            "a elección entre papelón con limón o malta fría."
        ),
        category="combos",
        price_cents=2850000,
        currency="ARS",
        image_url="/images/products/combo-dulce-quesillo-bebidas.svg",
        is_available=True,
        sort_order=13,
    ),
)
