"""
API route handlers.
"""

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

from database import get_db_session
from database.queries import (
    EXTERNAL_OPPONENT_TEAM_ID,
    create_historical_match,
    get_match,
    health_check,
    insert_match_player_ratings,
    list_matches,
    list_players,
    list_teams,
)
from auth.store import get_session
from api.score_encoding import parse_encoded_score
from api.stats_engine import compute_stats

router = APIRouter()


def _json(data: dict, status: int = 200) -> JSONResponse:
    return JSONResponse(content=data, status_code=status)


@router.get("/health")
async def handle_health():
    result = await health_check()
    return _json({"data": result})


@router.get("/teams")
async def handle_get_teams():
    try:
        with get_db_session() as db:
            items = list_teams(db)
            return _json({"data": items})
    except Exception as err:
        return _json({"error": {"code": "DB_ERROR", "message": str(err)}}, 500)


@router.get("/players")
async def handle_get_players():
    try:
        with get_db_session() as db:
            items = list_players(db)
            return _json({"data": items})
    except Exception as err:
        return _json({"error": {"code": "DB_ERROR", "message": str(err)}}, 500)


@router.get("/matches/{match_id}")
async def handle_get_match(request: Request, match_id: str):
    team_id = None
    auth_header = request.headers.get("authorization")
    if auth_header and auth_header.startswith("Bearer "):
        session = get_session(auth_header[7:])
        if session:
            team_id = session.get("team_id")
    try:
        with get_db_session() as db:
            match = get_match(db, match_id, team_id=team_id)
            if not match:
                return _json({"error": {"code": "NOT_FOUND", "message": "Match not found"}}, 404)
            return _json({"data": match})
    except Exception as err:
        return _json({"error": {"code": "DB_ERROR", "message": str(err)}}, 500)


@router.get("/matches")
async def handle_get_matches(request: Request):
    team_id = None
    auth_header = request.headers.get("authorization")
    if auth_header and auth_header.startswith("Bearer "):
        session_id = auth_header[7:]
        session = get_session(session_id)
        if session:
            team_id = session.get("team_id")
    try:
        with get_db_session() as db:
            items = list_matches(db, team_id=team_id)
            return _json({"data": items})
    except Exception as err:
        return _json({"error": {"code": "DB_ERROR", "message": str(err)}}, 500)


@router.get("/profile/stats")
async def handle_get_profile_stats(request: Request):
    auth_header = request.headers.get("authorization")
    session_id = auth_header[7:] if auth_header and auth_header.startswith("Bearer ") else None
    if not session_id:
        return _json({"error": {"code": "UNAUTHORIZED", "message": "No session"}}, 401)
    session = get_session(session_id)
    if not session:
        return _json({"error": {"code": "UNAUTHORIZED", "message": "Invalid or expired session"}}, 401)
    team_id = session.get("team_id")
    if not team_id:
        return _json({"error": {"code": "NO_TEAM", "message": "No team assigned"}}, 400)
    try:
        with get_db_session() as db:
            matches = list_matches(db, team_id=team_id)
            stats = compute_stats(matches, team_id)
            return _json({"data": stats})
    except Exception as err:
        return _json({"error": {"code": "DB_ERROR", "message": str(err)}}, 500)


@router.post("/matches/submit")
async def handle_submit_match(request: Request):
    auth_header = request.headers.get("authorization")
    session_id = auth_header[7:] if auth_header and auth_header.startswith("Bearer ") else None
    if not session_id:
        return _json({"error": {"code": "UNAUTHORIZED", "message": "No session"}}, 401)
    session = get_session(session_id)
    if not session:
        return _json({"error": {"code": "UNAUTHORIZED", "message": "Invalid or expired session"}}, 401)
    team_id = session.get("team_id")
    if not team_id:
        return _json({"error": {"code": "NO_TEAM", "message": "No team assigned"}}, 400)
    body = await request.json()
    encoded_score = body.get("encodedScore") if isinstance(body.get("encodedScore"), str) else ""
    if not encoded_score.strip():
        return _json({"error": {"code": "INVALID_INPUT", "message": "encodedScore is required"}}, 400)
    opponent_team_id = body.get("opponentTeamId")
    if not opponent_team_id:
        opponent_team_id = EXTERNAL_OPPONENT_TEAM_ID
    match_date = body.get("matchDate") if isinstance(body.get("matchDate"), str) else None
    if match_date and not match_date.strip():
        match_date = None
    try:
        parsed = parse_encoded_score(encoded_score)
    except ValueError as e:
        return _json({"error": {"code": "INVALID_ENCODED_SCORE", "message": str(e)}}, 400)
    try:
        with get_db_session() as db:
            try:
                match_id = create_historical_match(
                    db,
                    team_a_id=team_id,
                    team_b_id=opponent_team_id,
                    rating_type=parsed["rating_type"],
                    score=parsed["bitset"],
                    race_a=parsed.get("race_a"),
                    race_b=parsed.get("race_b"),
                    created_at=match_date,
                )
                insert_match_player_ratings(
                    db, match_id, team_id, opponent_team_id, parsed["rating_type"]
                )
                db.commit()
            except Exception:
                db.rollback()
                raise
        return _json({"data": {"matchId": match_id}})
    except Exception as err:
        return _json({"error": {"code": "DB_ERROR", "message": str(err)}}, 500)
