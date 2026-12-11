"""Creator profiles (FR-004, FR-005).

Choosing the "Sell" experience creates a creator profile and upgrades the
user's role to creator. Storefronts and slugs (FR-006) arrive in Sprint 3.
"""

import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field, HttpUrl
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.models import CreatorProfile, User
from app.database.session import get_db
from app.modules import audit
from app.modules.auth.service import get_current_user

router = APIRouter(tags=["creators"])


class CreatorCreate(BaseModel):
    display_name: str = Field(min_length=1, max_length=80)
    bio: str | None = Field(default=None, max_length=500)


class CreatorUpdate(BaseModel):
    display_name: str | None = Field(default=None, min_length=1, max_length=80)
    bio: str | None = Field(default=None, max_length=500)
    avatar_url: HttpUrl | None = None


class CreatorOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    display_name: str
    bio: str | None
    avatar_url: str | None
    status: str
    created_at: datetime


def _own_profile(db: Session, user: User) -> CreatorProfile:
    profile = db.scalar(select(CreatorProfile).where(CreatorProfile.user_id == user.id))
    if profile is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No creator profile")
    return profile


@router.post("/creators", response_model=CreatorOut, status_code=status.HTTP_201_CREATED)
def create_creator(
    body: CreatorCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> CreatorProfile:
    if db.scalar(select(CreatorProfile.id).where(CreatorProfile.user_id == user.id)):
        raise HTTPException(status.HTTP_409_CONFLICT, "Creator profile already exists")
    profile = CreatorProfile(user_id=user.id, display_name=body.display_name.strip(), bio=body.bio)
    db.add(profile)
    if user.role == "customer":
        user.role = "creator"
    db.flush()
    audit.record(
        db,
        actor_id=user.id,
        action="creator.created",
        entity_type="creator_profile",
        entity_id=profile.id,
    )
    db.commit()
    db.refresh(profile)
    return profile


@router.get("/creators/me", response_model=CreatorOut)
def get_my_creator(
    user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> CreatorProfile:
    return _own_profile(db, user)


@router.patch("/creators/me", response_model=CreatorOut)
def update_my_creator(
    body: CreatorUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> CreatorProfile:
    profile = _own_profile(db, user)
    changes = body.model_dump(exclude_unset=True)
    if changes.get("display_name", "") is None:
        raise HTTPException(422, "display_name cannot be empty")
    for field, value in changes.items():
        setattr(profile, field, str(value) if field == "avatar_url" and value else value)
    db.commit()
    db.refresh(profile)
    return profile
