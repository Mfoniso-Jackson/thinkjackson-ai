"""AI Design Studio API (FR-010..FR-028, API section 11.2)."""

import uuid
from datetime import UTC, datetime
from typing import Any, Literal

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database.models import Asset, Design, DesignVersion, Generation, User
from app.database.session import get_db
from app.integrations.image_generation.base import ASPECT_RATIOS
from app.integrations.storage.base import get_storage
from app.modules import audit
from app.modules.auth.service import get_current_user
from app.modules.content_policy.service import screen_text

from . import generation as gen_service
from . import images, print_area

router = APIRouter(prefix="/designs", tags=["designs"])


# ---------- schemas ----------


class GenerateRequest(BaseModel):
    prompt: str = Field(min_length=3, max_length=1000)
    style: Literal[tuple(gen_service.STYLE_HINTS)] | None = None  # type: ignore[valid-type]
    aspect_ratio: Literal[ASPECT_RATIOS] = "1:1"  # type: ignore[valid-type]
    variation_count: int = Field(default=4, ge=1)


class GenerationOut(BaseModel):
    generation_id: uuid.UUID
    status: str
    prompt: str
    style: str | None
    aspect_ratio: str
    variation_count: int
    design_ids: list[uuid.UUID]
    error_message: str | None
    created_at: datetime
    completed_at: datetime | None
    estimated_completion: datetime | None = None


class AssetOut(BaseModel):
    id: uuid.UUID
    url: str
    mime_type: str
    width: int | None
    height: int | None
    has_transparency: bool


class DesignOut(BaseModel):
    id: uuid.UUID
    title: str | None
    prompt: str | None
    source: str
    status: str
    generation_id: uuid.UUID | None
    latest_version: int
    asset: AssetOut | None
    created_at: datetime
    updated_at: datetime


class DesignUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=120)
    status: Literal["draft", "saved"] | None = None


class VersionCreate(BaseModel):
    editor_state: dict[str, Any] = Field(default_factory=dict)
    asset_id: uuid.UUID | None = None


class VersionOut(BaseModel):
    id: uuid.UUID
    version_number: int
    asset_id: uuid.UUID
    editor_state: dict[str, Any]
    created_at: datetime


class ValidateRequest(BaseModel):
    category: Literal["tshirt", "hoodie", "mug", "tote"]
    scale: float = print_area.DEFAULT_SCALE
    x: float = Field(default=0.5, ge=0, le=1)
    y: float = Field(default=0.5, ge=0, le=1)


# ---------- helpers ----------


def _asset_out(asset: Asset | None) -> AssetOut | None:
    if asset is None:
        return None
    settings = get_settings()
    return AssetOut(
        id=asset.id,
        url=get_storage(settings).signed_url(asset.storage_key, settings.signed_url_ttl_seconds),
        mime_type=asset.mime_type,
        width=asset.width,
        height=asset.height,
        has_transparency=bool(asset.metadata_.get("has_transparency")),
    )


def _latest_version(db: Session, design_id: uuid.UUID) -> DesignVersion | None:
    return db.scalar(
        select(DesignVersion)
        .where(DesignVersion.design_id == design_id)
        .order_by(DesignVersion.version_number.desc())
        .limit(1)
    )


def _design_out(db: Session, design: Design) -> DesignOut:
    version = _latest_version(db, design.id)
    asset_id = version.asset_id if version else design.original_asset_id
    return DesignOut(
        id=design.id,
        title=design.title,
        prompt=design.prompt,
        source=design.source,
        status=design.status,
        generation_id=design.generation_id,
        latest_version=version.version_number if version else 0,
        asset=_asset_out(db.get(Asset, asset_id) if asset_id else None),
        created_at=design.created_at,
        updated_at=design.updated_at,
    )


def _own_design(db: Session, user: User, design_id: uuid.UUID) -> Design:
    design = db.get(Design, design_id)
    # Same 404 for "missing" and "someone else's" so IDs cannot be probed.
    if design is None or design.owner_id != user.id or design.deleted_at is not None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Design not found")
    return design


def _generation_out(db: Session, gen: Generation) -> GenerationOut:
    design_ids = list(
        db.scalars(
            select(Design.id)
            .where(Design.generation_id == gen.id, Design.deleted_at.is_(None))
            .order_by(Design.created_at)
        )
    )
    return GenerationOut(
        generation_id=gen.id,
        status=gen.status,
        prompt=gen.prompt,
        style=gen.style,
        aspect_ratio=gen.aspect_ratio,
        variation_count=gen.variation_count,
        design_ids=design_ids,
        error_message=gen.error_message,
        created_at=gen.created_at,
        completed_at=gen.completed_at,
    )


# ---------- generation ----------


@router.post("/generate", response_model=GenerationOut, status_code=status.HTTP_202_ACCEPTED)
def generate(
    body: GenerateRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> GenerationOut:
    settings = get_settings()
    if body.variation_count > settings.generation_max_variations:
        raise HTTPException(
            422,
            f"variation_count must be at most {settings.generation_max_variations}",
        )
    screening = screen_text(body.prompt)
    if not screening.allowed:
        audit.record(
            db,
            actor_id=user.id,
            action="generation.blocked",
            entity_type="generation",
            details={"reasons": screening.reasons},
        )
        db.commit()
        raise HTTPException(
            422,
            {
                "message": "This prompt breaches the content and IP policy.",
                "reasons": screening.reasons,
            },
        )
    gen = gen_service.start_generation(
        db,
        user,
        prompt=body.prompt,
        style=body.style,
        aspect_ratio=body.aspect_ratio,
        variations=body.variation_count,
    )
    return _generation_out(db, gen)


@router.get("/generations/{generation_id}", response_model=GenerationOut)
def get_generation(
    generation_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> GenerationOut:
    gen = db.get(Generation, generation_id)
    if gen is None or gen.user_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Generation not found")
    return _generation_out(db, gen)


@router.post(
    "/generations/{generation_id}/retry",
    response_model=GenerationOut,
    status_code=status.HTTP_202_ACCEPTED,
)
def retry_generation(
    generation_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> GenerationOut:
    gen = db.get(Generation, generation_id)
    if gen is None or gen.user_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Generation not found")
    return _generation_out(db, gen_service.retry_generation(db, user, gen))


@router.get("/usage")
def usage(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> dict:
    limit = get_settings().generation_daily_image_limit
    used = gen_service.images_used_last_24h(db, user.id)
    return {"images_used_24h": used, "daily_limit": limit, "remaining": max(limit - used, 0)}


# ---------- designs ----------


@router.get("", response_model=list[DesignOut])
def list_designs(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    design_status: Literal["draft", "saved"] | None = Query(default=None, alias="status"),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
) -> list[DesignOut]:
    query = select(Design).where(Design.owner_id == user.id, Design.deleted_at.is_(None))
    if design_status:
        query = query.where(Design.status == design_status)
    rows = db.scalars(query.order_by(Design.created_at.desc()).limit(limit).offset(offset))
    return [_design_out(db, d) for d in rows]


@router.post("/upload", response_model=DesignOut, status_code=status.HTTP_201_CREATED)
async def upload_design(
    file: UploadFile = File(...),
    title: str | None = Form(default=None, max_length=120),
    rights_confirmed: bool = Form(default=False),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DesignOut:
    settings = get_settings()
    if not rights_confirmed:
        raise HTTPException(
            422,
            "You must confirm you own or have permission to use this artwork",
        )
    data = await file.read(settings.upload_max_bytes + 1)
    try:
        info = images.inspect(data, settings)
    except images.InvalidImage as exc:
        raise HTTPException(422, str(exc)) from exc
    if title:
        screening = screen_text(title)
        if not screening.allowed:
            raise HTTPException(
                422,
                {
                    "message": "Title breaches the content and IP policy.",
                    "reasons": screening.reasons,
                },
            )
    asset = images.store_asset(
        db,
        get_storage(settings),
        owner_id=user.id,
        data=data,
        info=info,
        file_type="upload",
        metadata={"original_filename": (file.filename or "")[:200]},
    )
    design = Design(
        owner_id=user.id,
        source="uploaded",
        title=title or (file.filename or "Upload")[:120],
        status="saved",
        original_asset_id=asset.id,
        moderation={
            "rights_confirmed": True,
            "rights_confirmed_at": datetime.now(UTC).isoformat(),
            "image_review": "pending",
        },
    )
    db.add(design)
    db.flush()
    db.add(DesignVersion(design_id=design.id, asset_id=asset.id, version_number=1))
    audit.record(
        db,
        actor_id=user.id,
        action="design.uploaded",
        entity_type="design",
        entity_id=design.id,
        details={"sha256": asset.sha256},
    )
    db.commit()
    return _design_out(db, design)


@router.get("/{design_id}", response_model=DesignOut)
def get_design(
    design_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> DesignOut:
    return _design_out(db, _own_design(db, user, design_id))


@router.patch("/{design_id}", response_model=DesignOut)
def update_design(
    design_id: uuid.UUID,
    body: DesignUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DesignOut:
    design = _own_design(db, user, design_id)
    if body.title is not None:
        screening = screen_text(body.title)
        if not screening.allowed:
            raise HTTPException(
                422,
                {
                    "message": "Title breaches the content and IP policy.",
                    "reasons": screening.reasons,
                },
            )
        design.title = body.title.strip()
    if body.status is not None:
        design.status = body.status
    db.commit()
    return _design_out(db, design)


@router.delete("/{design_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_design(
    design_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> None:
    design = _own_design(db, user, design_id)
    # Soft delete: products and orders may reference this design and must stay reproducible.
    # Physical file removal is handled by the retention policy job (not yet implemented).
    design.deleted_at = datetime.now(UTC)
    design.status = "deleted"
    audit.record(
        db, actor_id=user.id, action="design.deleted", entity_type="design", entity_id=design.id
    )
    db.commit()


@router.get("/{design_id}/versions", response_model=list[VersionOut])
def list_versions(
    design_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> list[VersionOut]:
    _own_design(db, user, design_id)
    rows = db.scalars(
        select(DesignVersion)
        .where(DesignVersion.design_id == design_id)
        .order_by(DesignVersion.version_number)
    )
    return [
        VersionOut(
            id=v.id,
            version_number=v.version_number,
            asset_id=v.asset_id,
            editor_state=v.editor_state,
            created_at=v.created_at,
        )
        for v in rows
    ]


@router.post(
    "/{design_id}/versions", response_model=VersionOut, status_code=status.HTTP_201_CREATED
)
def create_version(
    design_id: uuid.UUID,
    body: VersionCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> VersionOut:
    design = _own_design(db, user, design_id)
    # Lock the design row so concurrent saves get distinct version numbers.
    db.execute(select(Design.id).where(Design.id == design.id).with_for_update())
    latest = _latest_version(db, design.id)
    asset_id = body.asset_id or (latest.asset_id if latest else design.original_asset_id)
    asset = db.get(Asset, asset_id) if asset_id else None
    if asset is None or asset.owner_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Asset not found")
    next_number = (
        db.scalar(
            select(func.max(DesignVersion.version_number)).where(
                DesignVersion.design_id == design.id
            )
        )
        or 0
    ) + 1
    version = DesignVersion(
        design_id=design.id,
        asset_id=asset.id,
        version_number=next_number,
        editor_state=body.editor_state,
    )
    db.add(version)
    design.updated_at = datetime.now(UTC)
    db.commit()
    return VersionOut(
        id=version.id,
        version_number=version.version_number,
        asset_id=version.asset_id,
        editor_state=version.editor_state,
        created_at=version.created_at,
    )


@router.post("/{design_id}/validate")
def validate_design(
    design_id: uuid.UUID,
    body: ValidateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    design = _own_design(db, user, design_id)
    version = _latest_version(db, design.id)
    asset = db.get(Asset, version.asset_id if version else design.original_asset_id)
    if asset is None or not asset.width or not asset.height:
        raise HTTPException(status.HTTP_409_CONFLICT, "Design has no image to validate")
    return print_area.check(
        asset.width,
        asset.height,
        bool(asset.metadata_.get("has_transparency")),
        body.category,
        print_area.Placement(scale=body.scale, x=body.x, y=body.y),
    )
