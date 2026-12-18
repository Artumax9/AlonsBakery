from app.core.exceptions import MediaValidationError, PayloadTooLargeError
from app.storage.base import MediaStorage

MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB


def detect_image_extension(content: bytes) -> str | None:
    """Validate image type strictly via magic bytes (JPEG, PNG, WebP only)."""
    if len(content) >= 8 and content.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if len(content) >= 3 and content.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if len(content) >= 12 and content[:4] == b"RIFF" and content[8:12] == b"WEBP":
        return "webp"
    return None


class MediaService:
    """Validates uploaded images and delegates persistence to MediaStorage."""

    def __init__(self, storage: MediaStorage) -> None:
        self._storage = storage

    def upload_product_image(self, *, content: bytes) -> str:
        if not content:
            raise MediaValidationError("El archivo de imagen está vacío.")
        if len(content) > MAX_IMAGE_SIZE_BYTES:
            raise PayloadTooLargeError("La imagen supera el límite máximo de 5 MB.")

        extension = detect_image_extension(content)
        if extension is None:
            raise MediaValidationError("Formato no soportado. Subí una imagen JPG, PNG o WebP.")

        return self._storage.save_product_image(content=content, extension=extension)
