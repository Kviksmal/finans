"""Tests for security utilities."""

from app.core.security import hash_phone, generate_verification_code, create_access_token, verify_access_token


def test_hash_phone_deterministic():
    """Same phone number always produces the same hash."""
    assert hash_phone("+79001234567") == hash_phone("+79001234567")


def test_hash_phone_normalization():
    """Spaces and dashes are stripped before hashing."""
    assert hash_phone("+7 900 123-45-67") == hash_phone("+79001234567")


def test_hash_phone_different_numbers():
    """Different numbers produce different hashes."""
    assert hash_phone("+79001234567") != hash_phone("+79001234568")


def test_hash_phone_is_sha256():
    """Hash is a 64-char hex string (SHA-256)."""
    h = hash_phone("+79001234567")
    assert len(h) == 64
    assert all(c in "0123456789abcdef" for c in h)


def test_verification_code_format():
    """Verification code is a 6-digit string."""
    code = generate_verification_code()
    assert len(code) == 6
    assert code.isdigit()
    assert int(code) >= 100000


def test_jwt_roundtrip():
    """JWT token can be created and verified."""
    token = create_access_token({"sub": "test_hash"})
    payload = verify_access_token(token)
    assert payload is not None
    assert payload["sub"] == "test_hash"


def test_jwt_invalid_token():
    """Invalid token returns None."""
    assert verify_access_token("invalid.token.here") is None
