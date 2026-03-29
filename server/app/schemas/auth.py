from pydantic import BaseModel


class RequestCodeRequest(BaseModel):
    """Request SMS verification code."""
    phone_hash: str  # SHA-256 of phone number (hashed on client)


class VerifyCodeRequest(BaseModel):
    """Verify SMS code and register/login."""
    phone_hash: str
    code: str
    public_key: str  # Armored OpenPGP public key
    max_user_id: str | None = None
    email: str | None = None


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class LookupRequest(BaseModel):
    """Look up public keys for a list of phone hashes."""
    phone_hashes: list[str]


class LookupEntry(BaseModel):
    phone_hash: str
    public_key: str
    max_user_id: str | None = None
    email: str | None = None


class LookupResponse(BaseModel):
    contacts: list[LookupEntry]
