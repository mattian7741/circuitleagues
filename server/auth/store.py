"""Auth store: OTP codes in-memory; sessions persisted to database."""

import re
import time
import uuid
from typing import Any, Optional

from database.client import get_db_session
from sqlalchemy import text

OTP_EXPIRY_MS = 10 * 60 * 1000

_otp_store: dict = {}


def normalize_identifier(identifier: str) -> str:
    trimmed = identifier.strip().lower()
    if re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", trimmed):
        return trimmed
    return re.sub(r"\D", "", trimmed)


def is_valid_identifier(identifier: str) -> bool:
    trimmed = identifier.strip()
    is_email = bool(re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", trimmed))
    digits_only = re.sub(r"\s", "", trimmed)
    is_phone = bool(re.match(r"^[\d\s\-+().]{10,}$", digits_only))
    return is_email or is_phone


def create_otp(identifier: str) -> str:
    key = normalize_identifier(identifier)
    code = str(__import__("random").randint(100000, 999999))
    _otp_store[key] = {"code": code, "expires_at": int(time.time() * 1000) + OTP_EXPIRY_MS}
    return code


def verify_otp(identifier: str, code: str) -> dict:
    key = normalize_identifier(identifier)
    entry = _otp_store.get(key)
    if not entry:
        return {"valid": False}
    if int(time.time() * 1000) > entry["expires_at"]:
        _otp_store.pop(key, None)
        return {"valid": False}
    if entry["code"] != code:
        return {"valid": False}
    _otp_store.pop(key, None)
    return {"valid": True, "identifier": identifier.strip()}


def create_session(
    identifier: str,
    *,
    user_id: Optional[str] = None,
    player_id: Optional[str] = None,
    team_id: Optional[str] = None,
) -> str:
    session_id = f"sess_{int(time.time()*1000)}_{uuid.uuid4().hex[:13]}"
    with get_db_session() as db:
        try:
            db.execute(
                text(
                    """
                    INSERT INTO "user".sessions (session_id, identifier, user_id, player_id, team_id)
                    VALUES (:sid, :identifier, :user_id, :player_id, :team_id)
                    """
                ),
                {
                    "sid": session_id,
                    "identifier": identifier,
                    "user_id": user_id,
                    "player_id": player_id,
                    "team_id": team_id,
                },
            )
            db.commit()
        except Exception:
            db.rollback()
            raise
    return session_id


def get_session(session_id: str) -> Optional[dict[str, Any]]:
    with get_db_session() as db:
        row = db.execute(
            text(
                """
                SELECT session_id, identifier, user_id, player_id, team_id
                FROM "user".sessions
                WHERE session_id = :sid
                """
            ),
            {"sid": session_id},
        ).fetchone()
        if not row:
            return None
        return {
            "identifier": row[1],
            "user_id": str(row[2]) if row[2] else None,
            "player_id": str(row[3]) if row[3] else None,
            "team_id": str(row[4]) if row[4] else None,
        }


def delete_session(session_id: str) -> None:
    with get_db_session() as db:
        try:
            db.execute(
                text('DELETE FROM "user".sessions WHERE session_id = :sid'),
                {"sid": session_id},
            )
            db.commit()
        except Exception:
            db.rollback()
            raise
