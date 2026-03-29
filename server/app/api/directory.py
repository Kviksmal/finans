"""Directory lookup endpoints — find contacts by phone hash."""

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.user import User
from app.schemas.auth import LookupRequest, LookupResponse, LookupEntry

router = APIRouter(prefix="/directory", tags=["directory"])


@router.post("/lookup", response_model=LookupResponse)
async def lookup_contacts(
    req: LookupRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Look up registered users by phone hashes.

    Client hashes all phone contacts locally, sends hashes to server.
    Server returns public keys for matching users.
    This is how the "Who's already using the app?" feature works.
    """
    if len(req.phone_hashes) > 500:
        req.phone_hashes = req.phone_hashes[:500]

    result = await db.execute(
        select(User).where(
            User.phone_hash.in_(req.phone_hashes),
            User.is_active.is_(True),
        )
    )
    users = result.scalars().all()

    contacts = [
        LookupEntry(
            phone_hash=u.phone_hash,
            public_key=u.public_key,
            max_user_id=u.max_user_id,
            email=u.email,
        )
        for u in users
    ]

    return LookupResponse(contacts=contacts)
