from typing import Protocol


class MediaStorage(Protocol):
    """Abstract interface for storing uploaded product images (Local now, S3/R2 later)."""

    def save_product_image(self, *, content: bytes, extension: str) -> str:
        """Persist validated image bytes and return its public URL path."""
        ...
