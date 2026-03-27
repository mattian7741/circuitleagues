"""MVP2 API: onboarding wizard, proposed schedule."""

import logging
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, File, Request, UploadFile
from fastapi.responses import JSONResponse

log = logging.getLogger(__name__)

from database import get_db_session
from database.queries import (
    blend_to_clr,
    clr_to_display,
    ensure_proposed_matches,
    get_player_ratings_map,
    get_profile,
    get_team_player_id,
    _extract_ratings_from_league_affiliations,
    is_onboarding_complete,
    set_onboarding_complete,
    upsert_player_rating,
    upsert_profile,
)
from auth.store import get_session

router = APIRouter()


def _json(data: dict, status: int = 200) -> JSONResponse:
    return JSONResponse(content=data, status_code=status)


def _require_session(request: Request) -> dict | None:
    auth_header = request.headers.get("authorization")
    session_id = auth_header[7:] if auth_header and auth_header.startswith("Bearer ") else None
    if not session_id:
        return None
    return get_session(session_id)


@router.get("/onboarding/status")
async def handle_onboarding_status(request: Request):
    """Return onboarding completion status and current ratings."""
    session = _require_session(request)
    if not session:
        return _json({"error": {"code": "UNAUTHORIZED", "message": "No session"}}, 401)
    team_id = session.get("team_id")
    if not team_id:
        return _json({"error": {"code": "NO_TEAM", "message": "No team assigned"}}, 400)
    try:
        with get_db_session() as db:
            player_id = get_team_player_id(db, team_id)
            if not player_id:
                return _json({"error": {"code": "NO_PLAYER", "message": "No player"}}, 400)
            completed = is_onboarding_complete(db, player_id)
            ratings = get_player_ratings_map(db, player_id) if completed else {}
            apa8 = ratings.get("apa8b")
            apa9 = ratings.get("apa9b")
            fargo = ratings.get("fargorate")
            clr = clr_to_display(ratings.get("clr"))
            profile_data = get_profile(db, player_id)
            profile_seen = profile_data["profile_seen"] if profile_data else False
            return _json({
                "data": {
                    "completed": completed,
                    "profile_seen": profile_seen,
                    "ratings": {
                        "apa8": apa8,
                        "apa9": apa9,
                        "fargorate": fargo,
                        "clr": clr,
                    } if completed else None,
                }
            })
    except Exception as err:
        return _json({"error": {"code": "DB_ERROR", "message": str(err)}}, 500)


@router.post("/onboarding/complete")
async def handle_onboarding_complete(request: Request):
    """Complete onboarding: store APA8, APA9, Fargo; compute and store CLR."""
    session = _require_session(request)
    if not session:
        return _json({"error": {"code": "UNAUTHORIZED", "message": "No session"}}, 401)
    team_id = session.get("team_id")
    if not team_id:
        return _json({"error": {"code": "NO_TEAM", "message": "No team assigned"}}, 400)
    body = await request.json()
    apa8 = body.get("apa8")
    apa9 = body.get("apa9")
    fargorate = body.get("fargorate")
    if apa8 is not None:
        apa8 = int(apa8) if isinstance(apa8, (int, float, str)) and str(apa8).strip() else None
    if apa9 is not None:
        apa9 = int(apa9) if isinstance(apa9, (int, float, str)) and str(apa9).strip() else None
    if fargorate is not None:
        fargorate = int(fargorate) if isinstance(fargorate, (int, float, str)) and str(fargorate).strip() else None
    if apa8 is None and apa9 is None and fargorate is None:
        return _json({"error": {"code": "INVALID_INPUT", "message": "At least one rating (apa8, apa9, fargorate) is required"}}, 400)
    try:
        with get_db_session() as db:
            player_id = get_team_player_id(db, team_id)
            if not player_id:
                return _json({"error": {"code": "NO_PLAYER", "message": "No player"}}, 400)
            if apa8 is not None:
                upsert_player_rating(db, player_id, "apa8b", apa8)
            if apa9 is not None:
                upsert_player_rating(db, player_id, "apa9b", apa9)
            if fargorate is not None:
                upsert_player_rating(db, player_id, "fargorate", fargorate)
            clr = blend_to_clr(apa8, apa9, fargorate)
            upsert_player_rating(db, player_id, "clr", clr)
            set_onboarding_complete(db, player_id)
            db.commit()
            return _json({
                "data": {
                    "completed": True,
                    "ratings": {"apa8": apa8, "apa9": apa9, "fargorate": fargorate, "clr": clr_to_display(clr)},
                }
            })
    except Exception as err:
        return _json({"error": {"code": "DB_ERROR", "message": str(err)}}, 500)


@router.get("/profile")
async def handle_get_profile(request: Request):
    """Get current user's profile. Returns empty structure if no profile or table missing."""
    session = _require_session(request)
    if not session:
        return _json({"error": {"code": "UNAUTHORIZED", "message": "No session"}}, 401)
    team_id = session.get("team_id")
    if not team_id:
        return _json({"error": {"code": "NO_TEAM", "message": "No team assigned"}}, 400)
    try:
        with get_db_session() as db:
            player_id = get_team_player_id(db, team_id)
            if not player_id:
                return _json({"error": {"code": "NO_PLAYER", "message": "No player"}}, 400)
            profile_data = get_profile(db, player_id)
            if not profile_data:  # None when no row or profile table missing
                try:
                    ratings = get_player_ratings_map(db, player_id)
                    clr = ratings.get("clr")
                except Exception:
                    clr = None
                return _json({
                    "data": {
                        "full_name": None,
                        "name_aliases": [],
                        "league_affiliations": [],
                        "date_of_birth": None,
                        "gender": None,
                        "zip_code": None,
                        "distance_willing_to_travel": None,
                        "profile_picture_url": None,
                        "schedule_slots": {"whitelist": [], "blacklist": []},
                        "preferred_formats": [],
                        "avoid_formats": [],
                        "skill_range_plus_minus": None,
                        "match_frequency": None,
                        "profile_seen": False,
                        "clr": clr,
                        "created_at": None,
                        "updated_at": None,
                    }
                })
            return _json({"data": profile_data})
    except Exception as err:
        log.exception("GET /profile failed")
        return _json({"error": {"code": "DB_ERROR", "message": str(err)}}, 500)


@router.put("/profile")
async def handle_put_profile(request: Request):
    """Create or update profile. All fields optional. Sets profile_seen=True."""
    session = _require_session(request)
    if not session:
        return _json({"error": {"code": "UNAUTHORIZED", "message": "No session"}}, 401)
    team_id = session.get("team_id")
    if not team_id:
        return _json({"error": {"code": "NO_TEAM", "message": "No team assigned"}}, 400)
    body = await request.json()
    # Normalize list/string fields
    def _str(v):
        return str(v).strip() if v is not None and str(v).strip() else None
    def _int(v):
        if v is None: return None
        try: return int(v)
        except (ValueError, TypeError): return None
    def _list(v):
        if v is None: return []
        if isinstance(v, list): return [str(x).strip() for x in v if str(x).strip()]
        return []
    full_name = _str(body.get("full_name"))
    name_aliases = _list(body.get("name_aliases"))
    league_affiliations = body.get("league_affiliations")
    if league_affiliations is not None and not isinstance(league_affiliations, list):
        league_affiliations = []
    date_of_birth = _str(body.get("date_of_birth"))
    gender = _str(body.get("gender"))
    zip_code = _str(body.get("zip_code"))
    distance_willing_to_travel = _int(body.get("distance_willing_to_travel"))
    schedule_slots = body.get("schedule_slots")
    if schedule_slots is not None and not isinstance(schedule_slots, dict):
        schedule_slots = {"whitelist": [], "blacklist": []}
    preferred_formats = _list(body.get("preferred_formats"))
    avoid_formats = _list(body.get("avoid_formats"))
    skill_range_plus_minus = _int(body.get("skill_range_plus_minus"))
    match_frequency = _str(body.get("match_frequency"))
    try:
        with get_db_session() as db:
            player_id = get_team_player_id(db, team_id)
            if not player_id:
                return _json({"error": {"code": "NO_PLAYER", "message": "No player"}}, 400)
            upsert_profile(
                db, player_id,
                full_name=full_name,
                name_aliases=name_aliases,
                league_affiliations=league_affiliations if league_affiliations is not None else None,
                date_of_birth=date_of_birth,
                gender=gender,
                zip_code=zip_code,
                distance_willing_to_travel=distance_willing_to_travel,
                schedule_slots=schedule_slots,
                preferred_formats=preferred_formats,
                avoid_formats=avoid_formats,
                skill_range_plus_minus=skill_range_plus_minus,
                match_frequency=match_frequency,
                profile_seen=True,
            )
            db.commit()
            profile_data = get_profile(db, player_id)
            if not profile_data:
                # Fallback: get_profile failed; return what we just saved
                profile_data = {
                    "full_name": full_name,
                    "name_aliases": name_aliases or [],
                    "league_affiliations": league_affiliations or [],
                    "date_of_birth": date_of_birth,
                    "gender": gender,
                    "zip_code": zip_code,
                    "distance_willing_to_travel": distance_willing_to_travel,
                    "schedule_slots": schedule_slots or {"whitelist": [], "blacklist": []},
                    "preferred_formats": preferred_formats or [],
                    "avoid_formats": avoid_formats or [],
                    "skill_range_plus_minus": skill_range_plus_minus,
                    "match_frequency": match_frequency,
                    "profile_seen": True,
                    "profile_picture_url": None,
                    "clr": None,
                    "created_at": None,
                    "updated_at": None,
                }
            return _json({"data": profile_data})
    except Exception as err:
        return _json({"error": {"code": "DB_ERROR", "message": str(err)}}, 500)


@router.post("/profile/calculate-clr")
async def handle_calculate_clr(request: Request):
    """Calculate CLR from league_affiliations without saving. Returns display value (0-100)."""
    session = _require_session(request)
    if not session:
        return _json({"error": {"code": "UNAUTHORIZED", "message": "No session"}}, 401)
    body = await request.json()
    league_affiliations = body.get("league_affiliations") or []
    if not isinstance(league_affiliations, list):
        league_affiliations = []
    try:
        apa8, apa9, fargo, custom_vals = _extract_ratings_from_league_affiliations(league_affiliations)
        clr_internal = blend_to_clr(apa8, apa9, fargo, custom_vals if custom_vals else None)
        clr_display = clr_to_display(clr_internal)
        return _json({"data": {"clr": clr_display}})
    except Exception as err:
        return _json({"error": {"code": "CALC_ERROR", "message": str(err)}}, 500)


@router.post("/profile/picture")
async def handle_profile_picture(request: Request, file: UploadFile = File(...)):
    """Upload profile picture. Accepts image file (jpeg, png, webp). Returns URL."""
    session = _require_session(request)
    if not session:
        return _json({"error": {"code": "UNAUTHORIZED", "message": "No session"}}, 401)
    team_id = session.get("team_id")
    if not team_id:
        return _json({"error": {"code": "NO_TEAM", "message": "No team assigned"}}, 400)
    if not file.content_type or not file.content_type.startswith("image/"):
        return _json({"error": {"code": "INVALID_INPUT", "message": "File must be an image (jpeg, png, webp)"}}, 400)
    ext = ".jpg"
    if "png" in (file.content_type or ""):
        ext = ".png"
    elif "webp" in (file.content_type or ""):
        ext = ".webp"
    uploads_dir = Path(__file__).resolve().parent.parent / "uploads"
    uploads_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4().hex}{ext}"
    filepath = uploads_dir / filename
    try:
        contents = await file.read()
        if len(contents) > 5 * 1024 * 1024:
            return _json({"error": {"code": "INVALID_INPUT", "message": "File too large (max 5MB)"}}, 400)
        filepath.write_bytes(contents)
    except Exception as e:
        log.exception("Profile picture save failed")
        return _json({"error": {"code": "UPLOAD_ERROR", "message": str(e)}}, 500)
    url = f"/api/uploads/{filename}"
    try:
        with get_db_session() as db:
            player_id = get_team_player_id(db, team_id)
            if not player_id:
                return _json({"error": {"code": "NO_PLAYER", "message": "No player"}}, 400)
            upsert_profile(db, player_id, profile_picture_url=url)
            db.commit()
    except Exception as err:
        log.exception("Profile picture update failed")
        return _json({"error": {"code": "DB_ERROR", "message": str(err)}}, 500)
    return _json({"data": {"profile_picture_url": url}})


@router.post("/profile/skip")
async def handle_profile_skip(request: Request):
    """Mark profile as seen without saving. Used when user skips profile on first login."""
    session = _require_session(request)
    if not session:
        return _json({"error": {"code": "UNAUTHORIZED", "message": "No session"}}, 401)
    team_id = session.get("team_id")
    if not team_id:
        return _json({"error": {"code": "NO_TEAM", "message": "No team assigned"}}, 400)
    try:
        with get_db_session() as db:
            player_id = get_team_player_id(db, team_id)
            if not player_id:
                return _json({"error": {"code": "NO_PLAYER", "message": "No player"}}, 400)
            upsert_profile(db, player_id, profile_seen=True)
            db.commit()
            return _json({"data": {"profile_seen": True}})
    except Exception as err:
        return _json({"error": {"code": "DB_ERROR", "message": str(err)}}, 500)


@router.get("/schedule/proposed")
async def handle_get_proposed_schedule(request: Request):
    """Get proposed match schedule. Ensures matches exist (creates from pool if first time)."""
    session = _require_session(request)
    if not session:
        return _json({"error": {"code": "UNAUTHORIZED", "message": "No session"}}, 401)
    team_id = session.get("team_id")
    if not team_id:
        return _json({"error": {"code": "NO_TEAM", "message": "No team assigned"}}, 400)
    try:
        with get_db_session() as db:
            matches = ensure_proposed_matches(db, team_id)
            db.commit()
            return _json({"data": matches})
    except Exception as err:
        return _json({"error": {"code": "DB_ERROR", "message": str(err)}}, 500)
