"""Postgres-backed job queue.

Jobs are claimed with SELECT ... FOR UPDATE SKIP LOCKED, so several workers can
run safely. Failures are retried with exponential backoff; after max_attempts
a job moves to `dead` (the dead-letter state, PRD section 6) and its
handler's `on_dead` hook records the business failure.
"""

import logging
import traceback
import uuid
from collections.abc import Callable
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from typing import Any

from sqlalchemy import select, update
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session, sessionmaker

from app.database.models import Job

__all__ = ["Job", "Handler", "PermanentJobError", "enqueue", "register", "run_once"]

log = logging.getLogger("worker")


class PermanentJobError(Exception):
    """Raise from a handler to skip remaining retries and dead-letter immediately."""


@dataclass
class Handler:
    run: Callable[[Session, dict[str, Any]], None]
    on_dead: Callable[[Session, dict[str, Any], str], None] | None = None


HANDLERS: dict[str, Handler] = {}


def register(kind: str, handler: Handler) -> None:
    HANDLERS[kind] = handler


def enqueue(
    db: Session,
    kind: str,
    payload: dict[str, Any],
    *,
    dedupe_key: str | None = None,
    max_attempts: int = 3,
) -> None:
    """Add a job in the caller's transaction. A repeated dedupe_key is a no-op."""
    stmt = insert(Job).values(
        kind=kind, payload=payload, dedupe_key=dedupe_key, max_attempts=max_attempts
    )
    if dedupe_key:
        stmt = stmt.on_conflict_do_nothing(index_elements=["dedupe_key"])
    db.execute(stmt)


def _backoff(attempts: int) -> timedelta:
    return timedelta(seconds=min(2**attempts * 5, 600))


def run_once(sessions: sessionmaker[Session]) -> bool:
    """Claim and execute one ready job. Returns False when the queue is empty."""
    with sessions() as db:
        job = db.scalar(
            select(Job)
            .where(Job.status == "queued", Job.run_after <= datetime.now(UTC))
            .order_by(Job.run_after)
            .limit(1)
            .with_for_update(skip_locked=True)
        )
        if job is None:
            return False
        job.status = "running"
        job.attempts += 1
        job.locked_at = datetime.now(UTC)
        db.commit()
        job_id, kind, payload, attempts, max_attempts = (
            job.id,
            job.kind,
            dict(job.payload),
            job.attempts,
            job.max_attempts,
        )

    handler = HANDLERS.get(kind)
    error: str | None = None
    permanent = False
    with sessions() as db:
        try:
            if handler is None:
                raise PermanentJobError(f"No handler registered for job kind '{kind}'")
            handler.run(db, payload)
            db.commit()
        except PermanentJobError as exc:
            db.rollback()
            error, permanent = str(exc), True
        except Exception as exc:  # noqa: BLE001 - every failure must be recorded
            db.rollback()
            error = f"{type(exc).__name__}: {exc}"
            permanent = getattr(exc, "retryable", True) is False
            log.warning("job %s (%s) failed: %s\n%s", job_id, kind, error, traceback.format_exc())

    with sessions() as db:
        now = datetime.now(UTC)
        if error is None:
            values: dict[str, Any] = {"status": "succeeded", "finished_at": now, "last_error": None}
        elif permanent or attempts >= max_attempts:
            values = {"status": "dead", "finished_at": now, "last_error": error}
            if handler and handler.on_dead:
                handler.on_dead(db, payload, error)
        else:
            values = {
                "status": "queued",
                "run_after": now + _backoff(attempts),
                "last_error": error,
            }
        db.execute(update(Job).where(Job.id == job_id).values(**values, locked_at=None))
        db.commit()
    return True


def requeue_dead(db: Session, job_id: uuid.UUID) -> bool:
    """Administrative retry of a dead-lettered job (ADM-03)."""
    result = db.execute(
        update(Job)
        .where(Job.id == job_id, Job.status == "dead")
        .values(status="queued", attempts=0, run_after=datetime.now(UTC), finished_at=None)
    )
    return result.rowcount == 1


def recover_stale(db: Session, older_than: timedelta = timedelta(minutes=15)) -> int:
    """Return jobs orphaned by a crashed worker to the queue."""
    cutoff = datetime.now(UTC) - older_than
    result = db.execute(
        update(Job)
        .where(Job.status == "running", Job.locked_at < cutoff)
        .values(status="queued", locked_at=None, run_after=datetime.now(UTC))
    )
    return result.rowcount
