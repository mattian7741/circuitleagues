"""
User/player/team creation and lookup tied to auth identifiers.
On first sign-in: create user, player, and team-of-1; reuse on subsequent sign-ins.
"""

import re
from typing import Optional
from uuid import UUID

from sqlalchemy import text

from database.client import get_db_session


def _is_email(identifier: str) -> bool:
    return bool(re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", identifier.strip()))


def _normalize_phone(identifier: str) -> str:
    return re.sub(r"\D", "", identifier.strip())


def get_or_create_user(identifier: str) -> Optional[UUID]:
    """Get or create user.users by identifier (email or phone). Returns user_id or None on error."""
    trimmed = identifier.strip()
    if not trimmed:
        return None
    is_email = _is_email(trimmed)
    with get_db_session() as db:
        try:
            if is_email:
                email = trimmed.lower()
                row = db.execute(
                    text('SELECT user_id FROM "user".users WHERE email = :email'),
                    {"email": email},
                ).fetchone()
                if row:
                    return row[0]
                r = db.execute(
                    text(
                        """
                        INSERT INTO "user".users (email, updated_at)
                        VALUES (:email, now())
                        RETURNING user_id
                        """
                    ),
                    {"email": email},
                ).fetchone()
                db.commit()
                return r[0] if r else None
            else:
                phone = _normalize_phone(trimmed)
                if len(phone) < 10:
                    return None
                row = db.execute(
                    text('SELECT user_id FROM "user".users WHERE phone_number = :phone'),
                    {"phone": phone},
                ).fetchone()
                if row:
                    return row[0]
                r = db.execute(
                    text(
                        """
                        INSERT INTO "user".users (phone_number, updated_at)
                        VALUES (:phone, now())
                        RETURNING user_id
                        """
                    ),
                    {"phone": phone},
                ).fetchone()
                db.commit()
                return r[0] if r else None
        except Exception:
            db.rollback()
            raise


def get_or_create_player(user_id: UUID) -> Optional[UUID]:
    """Get or create circuitleagues.player for user. Returns player_id or None."""
    with get_db_session() as db:
        try:
            row = db.execute(
                text(
                    "SELECT player_id FROM circuitleagues.player WHERE user_id = :uid"
                ),
                {"uid": str(user_id)},
            ).fetchone()
            if row:
                return row[0]
            r = db.execute(
                text(
                    """
                    INSERT INTO circuitleagues.player (user_id, updated_at)
                    VALUES (:uid, now())
                    RETURNING player_id
                    """
                ),
                {"uid": str(user_id)},
            ).fetchone()
            db.commit()
            return r[0] if r else None
        except Exception:
            db.rollback()
            raise


def get_or_create_team_of_one(player_id: UUID) -> Optional[UUID]:
    """Get or create a team-of-1 for the player. Returns team_id or None."""
    with get_db_session() as db:
        try:
            row = db.execute(
                text("""
                    SELECT t.team_id FROM circuitleagues.team t
                    JOIN circuitleagues.team_member tm ON t.team_id = tm.team_id
                    WHERE tm.player_id = :pid
                    GROUP BY t.team_id
                    HAVING COUNT(*) = 1
                    LIMIT 1
                """),
                {"pid": str(player_id)},
            ).fetchone()
            if row:
                return row[0]
            r = db.execute(
                text(
                    """
                    INSERT INTO circuitleagues.team (name, updated_at)
                    VALUES ('My Team', now())
                    RETURNING team_id
                    """
                )
            ).fetchone()
            if not r:
                db.rollback()
                return None
            team_id = r[0]
            db.execute(
                text(
                    """
                    INSERT INTO circuitleagues.team_member (team_id, player_id, created_at)
                    VALUES (:tid, :pid, now())
                    """
                ),
                {"tid": str(team_id), "pid": str(player_id)},
            )
            db.commit()
            return team_id
        except Exception:
            db.rollback()
            raise
