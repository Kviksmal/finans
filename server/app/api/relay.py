"""Message relay endpoint — forwards encrypted messages via MAX Bot API."""

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

from app.services.max_bot import send_message

router = APIRouter(prefix="/relay", tags=["relay"])


class RelayRequest(BaseModel):
    """Relay an encrypted message to a recipient via MAX."""
    recipient_max_id: str
    encrypted_payload: str  # base64-encoded encrypted message


class RelayResponse(BaseModel):
    delivered: bool


@router.post("/send", response_model=RelayResponse)
async def relay_message(req: RelayRequest):
    """
    Relay an encrypted message through the server's MAX bot.

    Flow:
    1. Client encrypts message with recipient's public key
    2. Client sends encrypted blob to this endpoint
    3. Server forwards it via MAX Bot API to recipient's MAX account
    4. Recipient's app decrypts with their private key

    The server CANNOT read the message — it only sees encrypted data.
    """
    if len(req.encrypted_payload) > 65536:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Message too large (max 64KB)",
        )

    delivered = await send_message(req.recipient_max_id, req.encrypted_payload)

    if not delivered:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to deliver via MAX",
        )

    return RelayResponse(delivered=True)
