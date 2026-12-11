"""AI generation: quota, job creation and the worker handler.

Billing policy (FR-018, PRD section 7 "usage is deducted only according to the
defined billing policy"):
  * Requested images are reserved against the user's rolling 24-hour quota
    when the generation is queued.
  * A generation that ends `failed` releases its reservation: users are never
    charged quota for provider failures.
  * Completed generations write an `ai_usage` row with the provider cost, which
    feeds the AI allocation in per-order contribution reporting.
"""

import uuid
from datetime import UTC, datetime, timedelta
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database.models import AiUsage, Design, DesignVersion, Generation, User
from app.integrations.image_generation import get_image_provider
from app.integrations.storage.base import get_storage
from app.workers import queue

from . import images

JOB_KIND = "designs.generate"

STYLE_HINTS = {
    "minimalist": "minimalist, clean lines, limited colour palette",
    "vintage": "vintage screen-print look, distressed texture, retro palette",
    "bold": "bold graphic, high contrast, thick outlines",
    "illustrative": "detailed hand-drawn illustration",
    "typographic": "typographic design with strong lettering",
}

PRINT_SUFFIX = (
    "Single centred graphic isolated on a transparent background, no mockup, no garment, "
    "no frame, print-ready artwork for merchandise."
)


def build_prompt(prompt: str, style: str | None) -> str:
    parts = [prompt.strip()]
    if style and style in STYLE_HINTS:
        parts.append(f"Style: {STYLE_HINTS[style]}.")
    parts.append(PRINT_SUFFIX)
    return " ".join(parts)


def images_used_last_24h(db: Session, user_id: uuid.UUID) -> int:
    since = datetime.now(UTC) - timedelta(hours=24)
    used = db.scalar(
        select(func.coalesce(func.sum(Generation.variation_count), 0)).where(
            Generation.user_id == user_id,
            Generation.created_at >= since,
            Generation.status.in_(("queued", "processing", "completed")),
        )
    )
    return int(used or 0)


def _lock_user_quota(db: Session, user_id: uuid.UUID) -> None:
    # Serialises quota checks per user so concurrent requests cannot overspend.
    db.execute(text("SELECT pg_advisory_xact_lock(hashtext(:k))"), {"k": f"quota:{user_id}"})


def _check_quota(db: Session, user: User, requested: int, settings: Settings) -> None:
    if user.role == "admin":
        return
    used = images_used_last_24h(db, user.id)
    if used + requested > settings.generation_daily_image_limit:
        remaining = max(settings.generation_daily_image_limit - used, 0)
        raise HTTPException(
            status.HTTP_429_TOO_MANY_REQUESTS,
            f"Daily generation limit reached ({remaining} images remaining in the last 24 hours)",
        )


def start_generation(
    db: Session, user: User, *, prompt: str, style: str | None, aspect_ratio: str, variations: int
) -> Generation:
    settings = get_settings()
    _lock_user_quota(db, user.id)
    _check_quota(db, user, variations, settings)
    gen = Generation(
        user_id=user.id,
        provider=settings.image_provider,
        prompt=prompt.strip(),
        style=style,
        aspect_ratio=aspect_ratio,
        variation_count=variations,
        status="queued",
    )
    db.add(gen)
    db.flush()
    queue.enqueue(
        db,
        JOB_KIND,
        {"generation_id": str(gen.id)},
        dedupe_key=f"{JOB_KIND}:{gen.id}:0",
        max_attempts=settings.job_max_attempts,
    )
    db.commit()
    db.refresh(gen)
    return gen


def retry_generation(db: Session, user: User, gen: Generation) -> Generation:
    if gen.status != "failed":
        raise HTTPException(status.HTTP_409_CONFLICT, "Only failed generations can be retried")
    settings = get_settings()
    _lock_user_quota(db, user.id)
    _check_quota(db, user, gen.variation_count, settings)
    gen.status = "queued"
    gen.error_message = None
    retry_number = db.scalar(
        select(func.count())
        .select_from(queue.Job)
        .where(queue.Job.kind == JOB_KIND, queue.Job.payload["generation_id"].astext == str(gen.id))
    )
    queue.enqueue(
        db,
        JOB_KIND,
        {"generation_id": str(gen.id)},
        dedupe_key=f"{JOB_KIND}:{gen.id}:{retry_number}",
        max_attempts=settings.job_max_attempts,
    )
    db.commit()
    db.refresh(gen)
    return gen


def run_generation_job(db: Session, payload: dict[str, Any]) -> None:
    gen = db.scalar(
        select(Generation)
        .where(Generation.id == uuid.UUID(payload["generation_id"]))
        .with_for_update()
    )
    if gen is None:
        raise queue.PermanentJobError("Generation not found")
    if gen.status in ("completed", "cancelled"):
        return  # idempotent: a duplicate or late job does nothing

    gen.status = "processing"
    gen.attempts += 1
    db.commit()  # make "processing" visible to the polling client

    settings = get_settings()
    provider = get_image_provider(settings)
    result = provider.generate(
        build_prompt(gen.prompt, gen.style), gen.aspect_ratio, gen.variation_count
    )

    storage = get_storage(settings)
    total_cost = 0
    for index, image in enumerate(result.images):
        info = images.inspect(image.data, settings)
        asset = images.store_asset(
            db,
            storage,
            owner_id=gen.user_id,
            data=image.data,
            info=info,
            file_type="generated",
            metadata={"generation_id": str(gen.id), "variation": index},
        )
        design = Design(
            owner_id=gen.user_id,
            generation_id=gen.id,
            source="generated",
            title=gen.prompt[:80],
            prompt=gen.prompt,
            status="draft",
            original_asset_id=asset.id,
            moderation={"prompt_screen": "passed"},
        )
        db.add(design)
        db.flush()
        db.add(DesignVersion(design_id=design.id, asset_id=asset.id, version_number=1))
        total_cost += image.cost_minor

    gen.status = "completed"
    gen.provider = result.provider
    gen.model = result.model
    gen.usage_cost_minor = total_cost
    gen.completed_at = datetime.now(UTC)
    db.add(
        AiUsage(
            user_id=gen.user_id,
            generation_id=gen.id,
            provider=result.provider,
            model=result.model,
            operation="generate",
            images=len(result.images),
            cost_minor=total_cost,
        )
    )


def on_generation_dead(db: Session, payload: dict[str, Any], error: str) -> None:
    gen = db.get(Generation, uuid.UUID(payload["generation_id"]))
    if gen is not None and gen.status not in ("completed", "cancelled"):
        gen.status = "failed"
        gen.error_message = _public_error(error)


def _public_error(error: str) -> str:
    if "rejected request" in error:
        return "The image provider declined this prompt. Try rephrasing it."
    return "Generation failed after several attempts. Please try again."


queue.register(JOB_KIND, queue.Handler(run=run_generation_job, on_dead=on_generation_dead))
