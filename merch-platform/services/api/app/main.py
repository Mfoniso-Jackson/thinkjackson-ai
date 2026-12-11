import logging

from fastapi import APIRouter, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from sqlalchemy import text

from app.config import get_settings
from app.database.session import get_engine
from app.integrations.storage.base import LocalStorage, get_storage
from app.modules.creators.router import router as creators_router
from app.modules.designs.router import router as designs_router
from app.modules.users.router import router as users_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="Merch Platform API",
        version="0.1.0",
        docs_url="/docs" if settings.app_env != "production" else None,
        redoc_url=None,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "DELETE"],
        allow_headers=["Authorization", "Content-Type", "X-Dev-User", "Idempotency-Key"],
    )

    v1 = APIRouter(prefix="/api/v1")
    v1.include_router(users_router)
    v1.include_router(creators_router)
    v1.include_router(designs_router)
    app.include_router(v1)

    @app.get("/health", tags=["ops"])
    def health() -> dict:
        with get_engine().connect() as conn:
            conn.execute(text("SELECT 1"))
        return {"status": "ok", "env": settings.app_env}

    @app.get("/files/{key:path}", include_in_schema=False)
    def local_file(key: str, expires: int = Query(...), sig: str = Query(...)) -> Response:
        """Serves signed URLs for local storage. With R2, clients go straight to R2."""
        storage = get_storage()
        if not isinstance(storage, LocalStorage) or not storage.verify(key, expires, sig):
            raise HTTPException(403, "Invalid or expired link")
        try:
            data = storage.get(key)
        except (FileNotFoundError, ValueError):
            raise HTTPException(404, "Not found") from None
        media = "image/png" if key.endswith(".png") else "image/jpeg"
        return Response(data, media_type=media, headers={"Cache-Control": "private, max-age=300"})

    return app


app = create_app()
