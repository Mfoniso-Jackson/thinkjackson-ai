import time

import jwt
from sqlalchemy import text

from tests.conftest import auth

SECRET = "test-jwt-secret-that-is-long-enough-for-hs256"


def token(sub="sub-1", email="bob@example.com", aud="authenticated", exp_offset=3600):
    return jwt.encode(
        {"sub": sub, "email": email, "aud": aud, "exp": int(time.time()) + exp_offset},
        SECRET,
        algorithm="HS256",
    )


def test_protected_route_rejects_anonymous(client):
    assert client.get("/api/v1/users/me").status_code == 401


def test_valid_jwt_creates_user_on_first_request(client):
    r = client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {token()}"})
    assert r.status_code == 200
    assert r.json()["email"] == "bob@example.com"
    assert r.json()["role"] == "customer"


def test_expired_wrong_audience_and_tampered_tokens_rejected(client):
    for bad in (
        token(exp_offset=-10),
        token(aud="other"),
        token()[:-3] + "abc",
        jwt.encode(
            {"sub": "x", "email": "e@x.com", "aud": "authenticated", "exp": int(time.time()) + 60},
            "wrong-secret-wrong-secret-wrong!!",
            algorithm="HS256",
        ),
    ):
        r = client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {bad}"})
        assert r.status_code == 401, bad


def test_role_claim_in_token_is_ignored(client):
    t = jwt.encode(
        {
            "sub": "s2",
            "email": "eve@example.com",
            "aud": "authenticated",
            "role": "admin",
            "exp": int(time.time()) + 60,
        },
        SECRET,
        algorithm="HS256",
    )
    r = client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {t}"})
    assert r.json()["role"] == "customer"


def test_suspended_user_is_blocked(client, sessions):
    client.get("/api/v1/users/me", headers=auth("sus@example.com"))
    with sessions() as db:
        db.execute(text("UPDATE users SET status='suspended' WHERE email='sus@example.com'"))
        db.commit()
    assert client.get("/api/v1/users/me", headers=auth("sus@example.com")).status_code == 403


def test_update_profile(client):
    r = client.patch("/api/v1/users/me", json={"display_name": "Alice"}, headers=auth())
    assert r.status_code == 200 and r.json()["display_name"] == "Alice"


def test_creator_onboarding_upgrades_role(client):
    r = client.post("/api/v1/creators", json={"display_name": "Alice Studio"}, headers=auth())
    assert r.status_code == 201
    assert client.get("/api/v1/users/me", headers=auth()).json()["role"] == "creator"
    assert (
        client.post("/api/v1/creators", json={"display_name": "Again"}, headers=auth()).status_code
        == 409
    )
    r = client.patch("/api/v1/creators/me", json={"bio": "I make shirts"}, headers=auth())
    assert r.json()["bio"] == "I make shirts"
    assert client.get("/api/v1/creators/me", headers=auth("other@example.com")).status_code == 404


def test_production_settings_refuse_dev_auth():
    import pytest
    from pydantic import ValidationError

    from app.config import Settings

    with pytest.raises(ValidationError):
        Settings(
            app_env="production", auth_dev_mode=True, app_secret="x" * 40, supabase_jwt_secret="y"
        )
    with pytest.raises(ValidationError):
        Settings(app_env="production", auth_dev_mode=False)  # default secret, no auth config
