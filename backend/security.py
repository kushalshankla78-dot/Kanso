import os
import re
import secrets
import time
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path
from threading import Lock

import bcrypt
import jwt
from fastapi import HTTPException, status

DEV_SECRET_FILE = Path(__file__).parent / ".dev_jwt_secret"
MAX_UPLOAD_BYTES = 25 * 1024 * 1024  # 25 MB limit per uploaded Drop Zone file


def _load_jwt_secret() -> str:
    env_secret = os.getenv("KANSO_JWT_SECRET", "").strip()
    if env_secret:
        if len(env_secret) < 32:
            raise RuntimeError("KANSO_JWT_SECRET must be at least 32 characters long.")
        return env_secret

    if os.getenv("KANSO_ENV", "development").lower() == "production":
        raise RuntimeError("KANSO_JWT_SECRET must be set in production!")

    # Local dev only: persist an ephemeral 64-hex-char secret outside git
    if DEV_SECRET_FILE.exists():
        stored = DEV_SECRET_FILE.read_text(encoding="utf-8").strip()
        if len(stored) >= 32:
            return stored
    generated = secrets.token_hex(32)
    DEV_SECRET_FILE.write_text(generated, encoding="utf-8")
    return generated


JWT_SECRET = _load_jwt_secret()
JWT_ALGO = "HS256"
JWT_EXPIRES_HOURS = int(os.getenv("KANSO_JWT_EXPIRES_HOURS", "168"))

EMAIL_RE = re.compile(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")


def validate_email(email: str) -> str:
    clean = (email or "").strip().lower()
    if not clean or len(clean) > 254 or not EMAIL_RE.match(clean):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    return clean


def validate_password(password: str) -> str:
    if not password or len(password) < 8 or len(password) > 128:
        raise HTTPException(status_code=400, detail="Password must be between 8 and 128 characters.")
    return password


def is_admin_email(email: str) -> bool:
    raw = os.getenv("KANSO_ADMIN_EMAILS", "")
    admins = {e.strip().lower() for e in raw.split(",") if e.strip()}
    return email.strip().lower() in admins


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt(rounds=12)).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))
    except Exception:
        return False


def create_access_token(user_id: str, email: str, role: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(hours=JWT_EXPIRES_HOURS)).timestamp()),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


def decode_access_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expired. Please log in again.")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authentication token.")


class RateLimiter:
    """Thread-safe sliding-window rate limiter to protect auth & AI routes."""

    def __init__(self) -> None:
        self._hits: dict[str, list[float]] = defaultdict(list)
        self._lock = Lock()

    def check(self, key: str, max_requests: int, window_seconds: int) -> None:
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            recent = [t for t in self._hits[key] if t > cutoff]
            if len(recent) >= max_requests:
                self._hits[key] = recent
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Too many requests. Please wait a moment and try again.",
                )
            recent.append(now)
            self._hits[key] = recent


rate_limiter = RateLimiter()
