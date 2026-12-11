import io
import os
import tempfile

os.environ.setdefault(
    "DATABASE_URL", "postgresql+psycopg://postgres:postgres@localhost:5432/merch_test"
)
os.environ["APP_ENV"] = "test"
os.environ["AUTH_DEV_MODE"] = "true"
os.environ["SUPABASE_JWT_SECRET"] = "test-jwt-secret-that-is-long-enough-for-hs256"
os.environ["IMAGE_PROVIDER"] = "mock"
os.environ["STORAGE_BACKEND"] = "local"
os.environ["LOCAL_STORAGE_DIR"] = tempfile.mkdtemp(prefix="merch-test-storage-")
os.environ["GENERATION_DAILY_IMAGE_LIMIT"] = "10"

import pytest  # noqa: E402
from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from PIL import Image  # noqa: E402
from sqlalchemy import text  # noqa: E402

from app.database.session import get_engine, get_sessionmaker  # noqa: E402
from app.integrations.image_generation import set_image_provider  # noqa: E402
from app.main import app  # noqa: E402

API_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


@pytest.fixture(scope="session", autouse=True)
def migrated_db():
    cfg = Config(os.path.join(API_DIR, "alembic.ini"))
    cfg.set_main_option("script_location", os.path.join(API_DIR, "migrations"))
    command.downgrade(cfg, "base")
    command.upgrade(cfg, "head")
    yield


@pytest.fixture(autouse=True)
def clean_tables():
    yield
    set_image_provider(None)
    with get_engine().begin() as conn:
        tables = (
            conn.execute(
                text(
                    "SELECT tablename FROM pg_tables WHERE schemaname='public' "
                    "AND tablename <> 'alembic_version'"
                )
            )
            .scalars()
            .all()
        )
        # TRUNCATE bypasses the append-only row triggers, which is what tests need.
        conn.execute(text(f"TRUNCATE {', '.join(tables)} RESTART IDENTITY CASCADE"))


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def sessions():
    return get_sessionmaker()


def auth(email: str = "alice@example.com") -> dict:
    return {"X-Dev-User": email}


def png_bytes(size=(1200, 1200), transparent=True, fmt="PNG") -> bytes:
    mode = "RGBA" if transparent and fmt == "PNG" else "RGB"
    colour = (200, 30, 30, 0) if mode == "RGBA" else (200, 30, 30)
    img = Image.new(mode, size, colour)
    if mode == "RGBA":
        img.paste((10, 10, 200, 255), (100, 100, 400, 400))
    buf = io.BytesIO()
    img.save(buf, format=fmt)
    return buf.getvalue()
