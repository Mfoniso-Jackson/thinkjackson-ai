"""Object storage adapter.

Artwork is private. Clients never receive a permanent public URL for an asset;
they receive a short-lived signed URL (PRD section 6, "signed access to private
artwork").
"""

import hashlib
import hmac
import time
from pathlib import Path
from typing import Protocol
from urllib.parse import quote

from app.config import Settings


class Storage(Protocol):
    def put(self, key: str, data: bytes, content_type: str) -> None: ...
    def get(self, key: str) -> bytes: ...
    def delete(self, key: str) -> None: ...
    def signed_url(self, key: str, ttl_seconds: int) -> str: ...


def _local_signature(secret: str, key: str, expires: int) -> str:
    msg = f"{key}:{expires}".encode()
    return hmac.new(secret.encode(), msg, hashlib.sha256).hexdigest()


class LocalStorage:
    """Filesystem storage for development and tests, served via HMAC-signed URLs."""

    def __init__(self, root: str, secret: str, public_api_url: str) -> None:
        self.root = Path(root).resolve()
        self.secret = secret
        self.public_api_url = public_api_url.rstrip("/")

    def _path(self, key: str) -> Path:
        path = (self.root / key).resolve()
        if not path.is_relative_to(self.root):
            raise ValueError("Invalid storage key")
        return path

    def put(self, key: str, data: bytes, content_type: str) -> None:
        path = self._path(key)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)

    def get(self, key: str) -> bytes:
        return self._path(key).read_bytes()

    def delete(self, key: str) -> None:
        self._path(key).unlink(missing_ok=True)

    def signed_url(self, key: str, ttl_seconds: int) -> str:
        expires = int(time.time()) + ttl_seconds
        sig = _local_signature(self.secret, key, expires)
        return f"{self.public_api_url}/files/{quote(key)}?expires={expires}&sig={sig}"

    def verify(self, key: str, expires: int, sig: str) -> bool:
        if expires < int(time.time()):
            return False
        return hmac.compare_digest(_local_signature(self.secret, key, expires), sig)


class S3Storage:
    """S3-compatible storage (Cloudflare R2 in production)."""

    def __init__(self, settings: Settings) -> None:
        import boto3

        self.bucket = settings.r2_bucket_name
        self.client = boto3.client(
            "s3",
            endpoint_url=f"https://{settings.r2_account_id}.r2.cloudflarestorage.com",
            aws_access_key_id=settings.r2_access_key_id,
            aws_secret_access_key=settings.r2_secret_access_key,
            region_name="auto",
        )

    def put(self, key: str, data: bytes, content_type: str) -> None:
        self.client.put_object(Bucket=self.bucket, Key=key, Body=data, ContentType=content_type)

    def get(self, key: str) -> bytes:
        return self.client.get_object(Bucket=self.bucket, Key=key)["Body"].read()

    def delete(self, key: str) -> None:
        self.client.delete_object(Bucket=self.bucket, Key=key)

    def signed_url(self, key: str, ttl_seconds: int) -> str:
        return self.client.generate_presigned_url(
            "get_object", Params={"Bucket": self.bucket, "Key": key}, ExpiresIn=ttl_seconds
        )


_instance: Storage | None = None


def get_storage(settings: Settings | None = None) -> Storage:
    global _instance
    if _instance is None:
        from app.config import get_settings

        s = settings or get_settings()
        if s.storage_backend == "s3":
            _instance = S3Storage(s)
        else:
            _instance = LocalStorage(s.local_storage_dir, s.app_secret, s.public_api_url)
    return _instance


def reset_storage() -> None:
    global _instance
    _instance = None
