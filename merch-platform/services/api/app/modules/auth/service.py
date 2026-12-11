"""Authentication.

Registration, login, logout and password reset (FR-001..003) are delegated to
Supabase Auth on the frontend; this API never sees passwords. Every request
carries a Supabase access token, which is verified here:

  * HS256 tokens with the project's JWT secret (legacy Supabase projects), or
  * asymmetric tokens (ES256/RS256) against the project's JWKS endpoint.

A platform `users` row is created on first authenticated request. Roles are
held in our database, never taken from the token, so a user cannot grant
themselves creator or admin rights.
"""

from dataclasses import dataclass
from functools import lru_cache

import jwt
from fastapi import Depends, Header, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database.models import User
from app.database.session import get_db


@dataclass(frozen=True)
class Identity:
    subject: str
    email: str


def _unauthorised(detail: str = "Not authenticated") -> HTTPException:
    return HTTPException(
        status.HTTP_401_UNAUTHORIZED, detail, headers={"WWW-Authenticate": "Bearer"}
    )


@lru_cache
def _jwks_client(url: str) -> jwt.PyJWKClient:
    return jwt.PyJWKClient(url, cache_keys=True)


def verify_token(token: str, settings: Settings) -> Identity:
    try:
        header = jwt.get_unverified_header(token)
        alg = header.get("alg")
        if alg == "HS256":
            if not settings.supabase_jwt_secret:
                raise _unauthorised("HS256 tokens are not accepted")
            key: object = settings.supabase_jwt_secret
        elif alg in ("ES256", "RS256"):
            if not settings.supabase_url:
                raise _unauthorised("Asymmetric tokens are not configured")
            jwks_url = settings.supabase_url.rstrip("/") + "/auth/v1/.well-known/jwks.json"
            key = _jwks_client(jwks_url).get_signing_key_from_jwt(token).key
        else:
            raise _unauthorised("Unsupported token algorithm")
        claims = jwt.decode(
            token,
            key,  # type: ignore[arg-type]
            algorithms=[alg],
            audience=settings.auth_jwt_audience,
            options={"require": ["sub", "exp"]},
        )
    except jwt.PyJWTError as exc:
        raise _unauthorised("Invalid or expired token") from exc
    email = claims.get("email")
    if not email:
        raise _unauthorised("Token has no email claim")
    return Identity(subject=str(claims["sub"]), email=str(email).lower())


def get_identity(
    authorization: str | None = Header(default=None),
    x_dev_user: str | None = Header(default=None),
    settings: Settings = Depends(get_settings),
) -> Identity:
    if authorization and authorization.lower().startswith("bearer "):
        return verify_token(authorization[7:].strip(), settings)
    if x_dev_user and settings.auth_dev_mode and settings.app_env in ("development", "test"):
        email = x_dev_user.strip().lower()
        return Identity(subject=f"dev:{email}", email=email)
    raise _unauthorised()


def get_current_user(
    identity: Identity = Depends(get_identity), db: Session = Depends(get_db)
) -> User:
    user = db.scalar(select(User).where(User.auth_subject == identity.subject))
    if user is None:
        user = User(auth_subject=identity.subject, email=identity.email)
        db.add(user)
        try:
            db.commit()
        except IntegrityError:
            # Concurrent first request, or the email is already linked to another subject.
            db.rollback()
            user = db.scalar(select(User).where(User.auth_subject == identity.subject))
            if user is None:
                raise HTTPException(
                    status.HTTP_409_CONFLICT, "Email already registered to another account"
                ) from None
    if user.status != "active":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Account suspended")
    return user


def require_role(*roles: str):
    def _check(user: User = Depends(get_current_user)) -> User:
        if user.role not in roles and user.role != "admin":
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Insufficient permissions")
        return user

    return _check


require_admin = require_role("admin")
