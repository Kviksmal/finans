"""Authentication and registration endpoints."""

import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import generate_verification_code, create_access_token
from app.models.user import User
from app.schemas.auth import (
    RequestCodeRequest,
    VerifyCodeRequest,
    AuthResponse,
)
from app.services.sms import send_verification_code

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["auth"])

# In-memory store for verification codes (use Redis in production)
_pending_codes: dict[str, str] = {}


@router.post("/request-code")
async def request_code(req: RequestCodeRequest):
    """
    Step 1: Client sends SHA-256(phone_number).
    Server generates a code and sends SMS.

    Note: In the real flow, the client also sends the raw phone
    to a separate SMS endpoint. The server only stores the hash.
    """
    code = generate_verification_code()
    _pending_codes[req.phone_hash] = code

    await send_verification_code(req.phone_hash, code)

    return {"status": "ok", "message": "Verification code sent"}


@router.post("/verify", response_model=AuthResponse)
async def verify_code(
    req: VerifyCodeRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Step 2: Client sends code + public key.
    Server verifies code, registers/updates user, returns JWT.
    """
    expected = _pending_codes.get(req.phone_hash)
    if not expected or expected != req.code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification code",
        )

    # Remove used code
    _pending_codes.pop(req.phone_hash, None)

    # Upsert user
    result = await db.execute(
        select(User).where(User.phone_hash == req.phone_hash)
    )
    user = result.scalar_one_or_none()

    if user:
        user.public_key = req.public_key
        if req.max_user_id:
            user.max_user_id = req.max_user_id
        if req.email:
            user.email = req.email
    else:
        user = User(
            phone_hash=req.phone_hash,
            public_key=req.public_key,
            max_user_id=req.max_user_id,
            email=req.email,
        )
        db.add(user)

    await db.commit()

    token = create_access_token({"sub": req.phone_hash})
    return AuthResponse(access_token=token)
