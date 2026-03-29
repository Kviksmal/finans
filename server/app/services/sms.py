"""SMS verification service with pluggable providers."""

import logging

from app.core.config import settings

logger = logging.getLogger(__name__)


async def send_verification_code(phone_hash: str, code: str) -> bool:
    """
    Send verification code via SMS.

    In MVP we use a mock provider that logs the code.
    Production will use sms.ru or similar service.

    Note: phone_hash is used only for rate limiting.
    The actual phone number is provided by the client during
    the SMS send step (client-side, not stored on server).
    """
    if settings.sms_provider == "mock":
        logger.info(f"[MOCK SMS] Code for {phone_hash[:8]}...: {code}")
        return True

    # TODO: Implement real SMS providers (sms.ru, twilio)
    logger.error(f"Unknown SMS provider: {settings.sms_provider}")
    return False
