import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from jose import jwt

from app.core.config import settings


def hash_phone(phone: str) -> str:
    """Hash phone number with SHA-256. One-way — server never stores raw numbers."""
    normalized = phone.strip().replace(" ", "").replace("-", "")
    return hashlib.sha256(normalized.encode()).hexdigest()


def generate_verification_code() -> str:
    """Generate 6-digit SMS verification code."""
    return f"{secrets.randbelow(900000) + 100000}"


def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.access_token_expire_minutes)
    )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.secret_key, algorithm=settings.jwt_algorithm)


def verify_access_token(token: str) -> dict | None:
    try:
        return jwt.decode(token, settings.secret_key, algorithms=[settings.jwt_algorithm])
    except jwt.JWTError:
        return None
