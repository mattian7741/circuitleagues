"""Auth API route handlers."""

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

from auth.otp_delivery import send_otp
from auth.store import (
    create_otp,
    create_session,
    delete_session,
    get_session,
    is_valid_identifier,
    verify_otp,
)
from auth.user_service import (
    get_or_create_player,
    get_or_create_team_of_one,
    get_or_create_user,
)

router = APIRouter()


def _json(data: dict, status: int = 200) -> JSONResponse:
    return JSONResponse(content=data, status_code=status)


@router.post("/request-code")
async def handle_request_code(request: Request):
    body = await request.json()
    identifier = body.get("identifier", "") if isinstance(body.get("identifier"), str) else ""
    if not identifier.strip():
        return _json({"error": {"code": "INVALID_INPUT", "message": "Identifier is required"}}, 400)
    if not is_valid_identifier(identifier):
        return _json(
            {
                "error": {
                    "code": "INVALID_IDENTIFIER",
                    "message": "Please enter a valid phone number or email",
                }
            },
            400,
        )
    code = create_otp(identifier)
    if not send_otp(identifier, code):
        return _json(
            {"error": {"code": "DELIVERY_FAILED", "message": "Could not send code. Please try again."}},
            503,
        )
    return _json({"data": {"success": True}})


@router.post("/verify-code")
async def handle_verify_code(request: Request):
    body = await request.json()
    identifier = body.get("identifier", "") if isinstance(body.get("identifier"), str) else ""
    code = body.get("code", "") if isinstance(body.get("code"), str) else ""
    if not identifier.strip() or not code.strip():
        return _json(
            {"error": {"code": "INVALID_INPUT", "message": "Identifier and code are required"}},
            400,
        )
    result = verify_otp(identifier, code)
    if not result.get("valid"):
        return _json({"error": {"code": "INVALID_CODE", "message": "Invalid or expired code"}}, 401)
    ident = result["identifier"]
    user_id = player_id = team_id = None
    try:
        user_id = get_or_create_user(ident)
        if user_id:
            player_id = get_or_create_player(user_id)
            if player_id:
                team_id = get_or_create_team_of_one(player_id)
    except Exception:
        pass
    session_id = create_session(
        ident,
        user_id=str(user_id) if user_id else None,
        player_id=str(player_id) if player_id else None,
        team_id=str(team_id) if team_id else None,
    )
    data = {
        "sessionId": session_id,
        "identifier": ident,
        "userId": str(user_id) if user_id else None,
        "playerId": str(player_id) if player_id else None,
        "teamId": str(team_id) if team_id else None,
    }
    return _json({"data": data})


@router.post("/logout")
async def handle_logout(request: Request):
    auth_header = request.headers.get("authorization")
    session_id = auth_header[7:] if auth_header and auth_header.startswith("Bearer ") else None
    if session_id:
        delete_session(session_id)
    return _json({"data": {"success": True}})


@router.get("/session")
async def handle_get_session(request: Request):
    auth_header = request.headers.get("authorization")
    session_id = auth_header[7:] if auth_header and auth_header.startswith("Bearer ") else None
    if not session_id:
        return _json({"error": {"code": "UNAUTHORIZED", "message": "No session"}}, 401)
    session = get_session(session_id)
    if not session:
        return _json(
            {"error": {"code": "UNAUTHORIZED", "message": "Invalid or expired session"}}, 401
        )
    return _json({
        "data": {
            "identifier": session["identifier"],
            "userId": session.get("user_id"),
            "playerId": session.get("player_id"),
            "teamId": session.get("team_id"),
        }
    })
