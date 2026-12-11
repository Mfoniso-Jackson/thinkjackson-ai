"""Image inspection, validation and asset persistence."""

import hashlib
import io
import uuid
from dataclasses import dataclass

from PIL import Image, UnidentifiedImageError
from sqlalchemy.orm import Session

from app.config import Settings
from app.database.models import Asset
from app.integrations.storage.base import Storage

ALLOWED_FORMATS = {"PNG": "image/png", "JPEG": "image/jpeg"}
EXTENSIONS = {"image/png": "png", "image/jpeg": "jpg"}


class InvalidImage(ValueError):
    pass


@dataclass(frozen=True)
class ImageInfo:
    mime_type: str
    width: int
    height: int
    has_transparency: bool
    mode: str


def inspect(data: bytes, settings: Settings) -> ImageInfo:
    """Validate an image by content (never by filename or client MIME type)."""
    if not data:
        raise InvalidImage("File is empty")
    if len(data) > settings.upload_max_bytes:
        raise InvalidImage(f"File exceeds {settings.upload_max_bytes // (1024 * 1024)} MB limit")
    Image.MAX_IMAGE_PIXELS = settings.upload_max_pixels
    try:
        with Image.open(io.BytesIO(data)) as probe:
            probe.verify()
        with Image.open(io.BytesIO(data)) as img:
            fmt = img.format or ""
            if fmt not in ALLOWED_FORMATS:
                raise InvalidImage("Only PNG and JPEG images are supported")
            width, height = img.size
            if width * height > settings.upload_max_pixels:
                raise InvalidImage("Image dimensions are too large")
            if min(width, height) < 256:
                raise InvalidImage("Image must be at least 256 pixels on each side")
            has_alpha = img.mode in ("RGBA", "LA") or (
                img.mode == "P" and "transparency" in img.info
            )
            transparent = False
            if has_alpha:
                alpha = img.convert("RGBA").getchannel("A")
                transparent = alpha.getextrema()[0] < 255
            return ImageInfo(ALLOWED_FORMATS[fmt], width, height, transparent, img.mode)
    except InvalidImage:
        raise
    except (UnidentifiedImageError, Image.DecompressionBombError, OSError, SyntaxError) as exc:
        raise InvalidImage("File is not a valid PNG or JPEG image") from exc


def store_asset(
    db: Session,
    storage: Storage,
    *,
    owner_id: uuid.UUID,
    data: bytes,
    info: ImageInfo,
    file_type: str,
    metadata: dict | None = None,
) -> Asset:
    asset_id = uuid.uuid4()
    key = f"users/{owner_id}/{file_type}/{asset_id}.{EXTENSIONS[info.mime_type]}"
    storage.put(key, data, info.mime_type)
    asset = Asset(
        id=asset_id,
        owner_id=owner_id,
        storage_key=key,
        file_type=file_type,
        mime_type=info.mime_type,
        width=info.width,
        height=info.height,
        size_bytes=len(data),
        sha256=hashlib.sha256(data).hexdigest(),
        metadata_={
            "has_transparency": info.has_transparency,
            "mode": info.mode,
            **(metadata or {}),
        },
    )
    db.add(asset)
    db.flush()
    return asset
