"""MAX Bot API transport layer.

MAX (ex-TamTam) Bot API is used as the primary message transport.
Encrypted messages are sent as text through the bot.

API docs: https://dev.max.ru/docs-api
Base URL: https://platform-api.max.ru

Authentication: Token via Authorization header (query param deprecated Oct 2025).
Rate limit: 30 req/s. Max text: 4000 chars. Max file upload: 4 GB.
Bot registration requires a verified Russian legal entity (юрлицо).
"""

import logging

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)

BASE_URL = settings.max_api_base

# Max text message length in MAX API
MAX_TEXT_LENGTH = 4000


def _headers() -> dict:
    """Auth header — token via Authorization (not query param)."""
    return {"Authorization": settings.max_bot_token}


async def send_message(recipient_chat_id: str, encrypted_payload: str) -> bool:
    """
    Send an encrypted message to a user via MAX Bot API.

    The encrypted_payload is base64-encoded ciphertext. If it exceeds
    4000 chars (MAX limit), it is split into multiple messages.

    POST /messages?chat_id={chat_id}
    Body: { "text": "..." }
    """
    url = f"{BASE_URL}/messages"

    # Split long payloads into chunks (MAX limit: 4000 chars)
    chunks = [
        encrypted_payload[i : i + MAX_TEXT_LENGTH]
        for i in range(0, len(encrypted_payload), MAX_TEXT_LENGTH)
    ]

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            for chunk in chunks:
                resp = await client.post(
                    url,
                    params={"chat_id": recipient_chat_id},
                    headers=_headers(),
                    json={"text": chunk},
                )
                if resp.status_code != 200:
                    logger.warning(f"MAX API error {resp.status_code}: {resp.text}")
                    return False
            return True
    except httpx.HTTPError as e:
        logger.error(f"MAX API request failed: {e}")
        return False


async def get_updates(marker: int | None = None) -> dict:
    """
    Long-poll for new messages from MAX Bot API.

    GET /updates?marker={marker}&timeout=30
    Returns: { "updates": [...], "marker": <next_marker> }

    Each update has: update_type, user_locale, and nested message body.
    """
    url = f"{BASE_URL}/updates"
    params: dict = {"timeout": 30}
    if marker is not None:
        params["marker"] = marker

    try:
        async with httpx.AsyncClient(timeout=35.0) as client:
            resp = await client.get(url, params=params, headers=_headers())
            resp.raise_for_status()
            return resp.json()
    except httpx.HTTPError as e:
        logger.error(f"MAX API polling failed: {e}")
        return {"updates": [], "marker": marker}


async def get_bot_info() -> dict | None:
    """
    Get bot info to verify token is valid.
    GET /me
    """
    url = f"{BASE_URL}/me"

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(url, headers=_headers())
            resp.raise_for_status()
            return resp.json()
    except httpx.HTTPError as e:
        logger.error(f"Failed to get bot info: {e}")
        return None
