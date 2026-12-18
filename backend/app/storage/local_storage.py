from pathlib import Path
from uuid import uuid4


class LocalMediaStorage:
    """Stores product images under `<upload_dir>/products/` served at `/uploads/products/`."""

    def __init__(self, upload_dir: str) -> None:
        self._root = Path(upload_dir)
        self._products_dir = self._root / "products"
        self._products_dir.mkdir(parents=True, exist_ok=True)

    @property
    def root_dir(self) -> Path:
        return self._root

    def save_product_image(self, *, content: bytes, extension: str) -> str:
        filename = f"{uuid4().hex}.{extension}"
        target = self._products_dir / filename
        target.write_bytes(content)
        return f"/uploads/products/{filename}"
