from sqlalchemy import select, text

from app.database.models import AiUsage, Generation, Job
from app.integrations.image_generation import set_image_provider
from app.integrations.image_generation.base import ProviderError
from app.integrations.image_generation.mock import MockImageProvider
from app.workers import queue
from tests.conftest import auth


def drain(sessions, max_jobs=20, force_ready=True):
    """Run queued jobs, ignoring retry backoff so tests do not sleep."""
    for _ in range(max_jobs):
        if force_ready:
            with sessions() as db:
                db.execute(text("UPDATE jobs SET run_after = NOW() WHERE status = 'queued'"))
                db.commit()
        if not queue.run_once(sessions):
            return


def start(client, prompt="Minimalist geometric fox", n=2, user="alice@example.com"):
    return client.post(
        "/api/v1/designs/generate",
        json={"prompt": prompt, "variation_count": n, "style": "minimalist"},
        headers=auth(user),
    )


def test_generation_is_async_and_produces_saved_designs(client, sessions):
    r = start(client)
    assert r.status_code == 202
    body = r.json()
    assert body["status"] == "queued" and body["design_ids"] == []

    drain(sessions)
    r = client.get(f"/api/v1/designs/generations/{body['generation_id']}", headers=auth())
    done = r.json()
    assert done["status"] == "completed"
    assert len(done["design_ids"]) == 2

    design = client.get(f"/api/v1/designs/{done['design_ids'][0]}", headers=auth()).json()
    assert design["source"] == "generated" and design["asset"]["has_transparency"]
    image = client.get(design["asset"]["url"].replace("http://localhost:8000", ""))
    assert image.status_code == 200 and image.content[:4] == b"\x89PNG"

    with sessions() as db:
        usage = db.scalars(select(AiUsage)).all()
        assert len(usage) == 1 and usage[0].images == 2 and usage[0].operation == "generate"


def test_invalid_requests_rejected(client):
    assert start(client, prompt="hi").status_code == 422
    assert start(client, n=9).status_code == 422
    r = client.post(
        "/api/v1/designs/generate",
        json={"prompt": "valid prompt", "aspect_ratio": "16:9"},
        headers=auth(),
    )
    assert r.status_code == 422


def test_ip_infringing_prompt_blocked(client, sessions):
    r = start(client, prompt="Mickey Mouse riding a skateboard")
    assert r.status_code == 422
    assert "mickey mouse" in str(r.json()).lower()
    with sessions() as db:
        assert db.scalar(select(Generation)) is None


def test_transient_provider_failure_is_retried(client, sessions):
    set_image_provider(MockImageProvider(fail_times=1))
    gen_id = start(client).json()["generation_id"]
    drain(sessions)
    r = client.get(f"/api/v1/designs/generations/{gen_id}", headers=auth()).json()
    assert r["status"] == "completed"
    with sessions() as db:
        assert db.scalar(select(Generation.attempts)) == 2


class AlwaysFails(MockImageProvider):
    def generate(self, prompt, aspect_ratio, variations):
        raise ProviderError("down")


def test_persistent_failure_dead_letters_and_user_can_retry(client, sessions):
    set_image_provider(AlwaysFails())
    gen_id = start(client).json()["generation_id"]
    drain(sessions)
    failed = client.get(f"/api/v1/designs/generations/{gen_id}", headers=auth()).json()
    assert failed["status"] == "failed" and failed["error_message"]
    with sessions() as db:
        job = db.scalar(select(Job))
        assert job.status == "dead" and job.attempts == 3

    # A failed generation does not count against quota.
    assert client.get("/api/v1/designs/usage", headers=auth()).json()["images_used_24h"] == 0

    set_image_provider(MockImageProvider())
    r = client.post(f"/api/v1/designs/generations/{gen_id}/retry", headers=auth())
    assert r.status_code == 202 and r.json()["status"] == "queued"
    drain(sessions)
    r = client.get(f"/api/v1/designs/generations/{gen_id}", headers=auth()).json()
    assert r["status"] == "completed" and len(r["design_ids"]) == 2
    # Completed generations cannot be retried.
    assert (
        client.post(f"/api/v1/designs/generations/{gen_id}/retry", headers=auth()).status_code
        == 409
    )


class Rejects(MockImageProvider):
    def generate(self, prompt, aspect_ratio, variations):
        raise ProviderError("OpenAI rejected request: safety", retryable=False)


def test_non_retryable_failure_fails_immediately(client, sessions):
    set_image_provider(Rejects())
    gen_id = start(client).json()["generation_id"]
    drain(sessions)
    with sessions() as db:
        assert db.scalar(select(Job.attempts)) == 1
    r = client.get(f"/api/v1/designs/generations/{gen_id}", headers=auth()).json()
    assert r["status"] == "failed" and "declined" in r["error_message"]


def test_duplicate_job_does_not_duplicate_designs(client, sessions):
    gen_id = start(client).json()["generation_id"]
    drain(sessions)
    with sessions() as db:
        queue.enqueue(db, "designs.generate", {"generation_id": gen_id})
        db.commit()
    drain(sessions)
    r = client.get(f"/api/v1/designs/generations/{gen_id}", headers=auth()).json()
    assert len(r["design_ids"]) == 2


def test_quota_enforced(client):
    # limit is 10 images per 24h in tests
    assert start(client, n=4).status_code == 202
    assert start(client, n=4).status_code == 202
    r = start(client, n=4)
    assert r.status_code == 429 and "2 images remaining" in r.json()["detail"]
    assert start(client, n=2).status_code == 202
    assert client.get("/api/v1/designs/usage", headers=auth()).json()["remaining"] == 0


def test_cannot_read_another_users_generation(client, sessions):
    gen_id = start(client).json()["generation_id"]
    drain(sessions)
    assert (
        client.get(
            f"/api/v1/designs/generations/{gen_id}", headers=auth("mallory@example.com")
        ).status_code
        == 404
    )
