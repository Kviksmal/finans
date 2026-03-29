from datetime import datetime, timezone

from sqlalchemy import String, Text, DateTime, Boolean
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class User(Base):
    """Directory entry: maps phone hash to public key and MAX user ID."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)

    # SHA-256 hash of phone number — server never sees raw phone
    phone_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True)

    # OpenPGP public key (armored ASCII)
    public_key: Mapped[str] = mapped_column(Text)

    # MAX messenger user ID (for routing messages via bot)
    max_user_id: Mapped[str | None] = mapped_column(String(64), nullable=True, index=True)

    # Email address (for Delta Chat email fallback transport)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # Device push token (for notifications)
    push_token: Mapped[str | None] = mapped_column(String(512), nullable=True)

    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
