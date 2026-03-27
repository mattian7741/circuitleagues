"""
Database queries for Circuit Leagues.
Uses raw SQL for Postgres schemata (user, circuitleagues).
"""

from sqlalchemy import text
from sqlalchemy.orm import Session


def _iso_datetime(dt) -> str | None:
    """Format datetime for JSON; JS-parseable ISO 8601."""
    if dt is None:
        return None
    s = dt.isoformat()
    return s.replace("+00:00", "Z") if "+00:00" in s else (s + "Z" if "Z" not in s and "+" not in s else s)


async def health_check():
    from database.client import engine

    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return {
            "ok": True,
            "db": "connected",
            "timestamp": __import__("datetime").datetime.utcnow().isoformat() + "Z",
        }
    except Exception:
        return {
            "ok": False,
            "db": "disconnected",
            "timestamp": __import__("datetime").datetime.utcnow().isoformat() + "Z",
        }


def list_teams(db: Session) -> list:
    rows = db.execute(
        text("""
            SELECT team_id, name, created_at
            FROM circuitleagues.team
            ORDER BY name
        """)
    ).fetchall()
    return [
        {
            "team_id": str(r[0]),
            "name": r[1],
            "created_at": r[2].isoformat() + "Z" if r[2] else None,
        }
        for r in rows
    ]


def list_players(db: Session) -> list:
    rows = db.execute(
        text("""
            SELECT p.player_id, p.user_id,
                   (SELECT json_agg(json_build_object('rating_type', r.rating_type, 'rating', r.rating))
                    FROM circuitleagues.rating r WHERE r.player_id = p.player_id) AS ratings
            FROM circuitleagues.player p
            ORDER BY p.created_at
        """)
    ).fetchall()
    result = []
    for r in rows:
        ratings = r[2] or []
        if isinstance(ratings, str):
            import json
            ratings = json.loads(ratings) if ratings else []
        result.append({
            "player_id": str(r[0]),
            "user_id": str(r[1]),
            "ratings": ratings,
        })
    return result


def list_matches(db: Session, team_id: str | None = None) -> list:
    """List matches. If team_id given, only matches where user's team participates."""
    if team_id:
        rows = db.execute(
            text("""
                SELECT m.match_id, m.rivalry_id, m.team_a_id, m.team_b_id,
                       ta.name AS team_a_name, tb.name AS team_b_name,
                       m.state, m.score, m.rating_type, m.race_a, m.race_b, m.created_at
                FROM circuitleagues.match m
                JOIN circuitleagues.team ta ON m.team_a_id = ta.team_id
                JOIN circuitleagues.team tb ON m.team_b_id = tb.team_id
                WHERE m.team_a_id = :tid OR m.team_b_id = :tid
                ORDER BY m.created_at DESC
            """),
            {"tid": team_id},
        ).fetchall()
    else:
        rows = db.execute(
            text("""
                SELECT m.match_id, m.rivalry_id, m.team_a_id, m.team_b_id,
                       ta.name AS team_a_name, tb.name AS team_b_name,
                       m.state, m.score, m.rating_type, m.race_a, m.race_b, m.created_at
                FROM circuitleagues.match m
                JOIN circuitleagues.team ta ON m.team_a_id = ta.team_id
                JOIN circuitleagues.team tb ON m.team_b_id = tb.team_id
                ORDER BY m.created_at DESC
            """)
        ).fetchall()
    return [
        {
            "match_id": str(r[0]),
            "rivalry_id": str(r[1]) if r[1] is not None else None,
            "team_a_id": str(r[2]),
            "team_b_id": str(r[3]),
            "team_a_name": r[4],
            "team_b_name": r[5],
            "state": r[6],
            "score": r[7],
            "rating_type": r[8],
            "race_a": r[9],
            "race_b": r[10],
            "created_at": _iso_datetime(r[11]),
        }
        for r in rows
    ]


def get_match(db: Session, match_id: str, team_id: str | None = None) -> dict | None:
    """Get single match with frozen ratings. If team_id given, only return if user participates."""
    rows = db.execute(
        text("""
            SELECT m.match_id, m.rivalry_id, m.team_a_id, m.team_b_id,
                   ta.name AS team_a_name, tb.name AS team_b_name,
                   m.state, m.score, m.rating_type, m.race_a, m.race_b, m.created_at
            FROM circuitleagues.match m
            JOIN circuitleagues.team ta ON m.team_a_id = ta.team_id
            JOIN circuitleagues.team tb ON m.team_b_id = tb.team_id
            WHERE m.match_id = :mid
        """),
        {"mid": match_id},
    ).fetchall()
    if not rows:
        return None
    r = rows[0]
    if team_id and str(r[2]) != team_id and str(r[3]) != team_id:
        return None
    ratings_rows = db.execute(
        text("""
            SELECT team_id, player_id, rating
            FROM circuitleagues.match_player_rating
            WHERE match_id = :mid
        """),
        {"mid": match_id},
    ).fetchall()
    frozen = [
        {"team_id": str(x[0]), "player_id": str(x[1]), "rating": x[2]}
        for x in ratings_rows
    ]
    return {
        "match_id": str(r[0]),
        "rivalry_id": str(r[1]) if r[1] is not None else None,
        "team_a_id": str(r[2]),
        "team_b_id": str(r[3]),
        "team_a_name": r[4],
        "team_b_name": r[5],
        "state": r[6],
        "score": r[7],
        "rating_type": r[8],
        "race_a": r[9],
        "race_b": r[10],
        "created_at": _iso_datetime(r[11]),
        "frozen_ratings": frozen,
    }


EXTERNAL_OPPONENT_TEAM_ID = "cccccccc-0000-4000-8000-000000000000"
EXTERNAL_OPPONENT_PLAYER_ID = "bbbbbbbb-0000-4000-8000-000000000000"


def create_historical_match(
    db: Session,
    team_a_id: str,
    team_b_id: str,
    rating_type: str,
    score: int,
    race_a: int | None = None,
    race_b: int | None = None,
    created_at: str | None = None,
) -> str:
    """Create a match without rivalry. Returns match_id. Caller must commit.
    created_at: ISO date (YYYY-MM-DD) or datetime string; defaults to now if not provided."""
    r = db.execute(
        text("""
            INSERT INTO circuitleagues.match (rivalry_id, team_a_id, team_b_id, rating_type, state, score, race_a, race_b, created_at, updated_at)
            VALUES (NULL, :ta, :tb, CAST(:rt AS circuitleagues.rating_type), 'completed', :score, :ra, :rb, COALESCE(CAST(:cat AS timestamptz), now()), now())
            RETURNING match_id
        """),
        {
            "ta": team_a_id,
            "tb": team_b_id,
            "rt": rating_type,
            "score": score,
            "ra": race_a,
            "rb": race_b,
            "cat": f"{created_at}T12:00:00Z" if created_at else None,
        },
    ).fetchone()
    return str(r[0])


def get_team_player_id(db: Session, team_id: str) -> str | None:
    """Get the single player_id for a team-of-1."""
    r = db.execute(
        text("SELECT player_id FROM circuitleagues.team_member WHERE team_id = :tid"),
        {"tid": team_id},
    ).fetchone()
    return str(r[0]) if r else None


def get_player_rating(db: Session, player_id: str, rating_type: str) -> int:
    """Get player rating for type, or 0 if none."""
    r = db.execute(
        text("SELECT rating FROM circuitleagues.rating WHERE player_id = :pid AND rating_type = :rt"),
        {"pid": player_id, "rt": rating_type},
    ).fetchone()
    return r[0] if r else 0


def get_player_ratings_map(db: Session, player_id: str) -> dict:
    """Get all ratings for a player as {rating_type: rating}."""
    rows = db.execute(
        text("SELECT rating_type, rating FROM circuitleagues.rating WHERE player_id = :pid"),
        {"pid": player_id},
    ).fetchall()
    return {str(r[0]): r[1] for r in rows}


def upsert_player_rating(db: Session, player_id: str, rating_type: str, rating: int) -> None:
    """Insert or update a player rating. Caller must commit."""
    db.execute(
        text("""
            INSERT INTO circuitleagues.rating (player_id, rating_type, rating, updated_at)
            VALUES (:pid, CAST(:rt AS circuitleagues.rating_type), :r, now())
            ON CONFLICT (player_id, rating_type) DO UPDATE SET rating = :r, updated_at = now()
        """),
        {"pid": player_id, "rt": rating_type, "r": rating},
    )


def set_onboarding_complete(db: Session, player_id: str) -> None:
    """Mark player as having completed onboarding. Caller must commit."""
    db.execute(
        text("UPDATE circuitleagues.player SET onboarding_complete = true WHERE player_id = :pid"),
        {"pid": player_id},
    )


def is_onboarding_complete(db: Session, player_id: str) -> bool:
    """Check if player has completed onboarding."""
    r = db.execute(
        text("SELECT onboarding_complete FROM circuitleagues.player WHERE player_id = :pid"),
        {"pid": player_id},
    ).fetchone()
    return bool(r and r[0])


# CLR: stored as 0-100000 internally; display/use in matches as 0-100 (drop last 3 digits)
# Percentile analogy throughout. Evolving CLR (post-match): wager transfer, robustness
# dampening, bell-curve calibration. See docs/CLR_SPEC.md.
CLR_SCALE = 1000  # internal = display * 1000
CLR_MAX_INTERNAL = 100000


def clr_to_display(clr_internal: int | None) -> int | None:
    """Convert internal CLR (0-100000) to display value (0-100)."""
    if clr_internal is None:
        return None
    return clr_internal // CLR_SCALE


def _apa8_to_percentile(sl: int) -> float:
    """APA 8-ball SL 2-7 → percentile. SL7 is clamp (top of APA scale, not global top)."""
    # Map 2→15th %ile, 7→85th %ile (SL7 ≠ 100)
    if sl <= 2:
        return 15.0
    if sl >= 7:
        return 85.0
    return 15.0 + (sl - 2) * (70.0 / 5)


def _apa9_to_percentile(sl: int) -> float:
    """APA 9-ball SL 1-9 → percentile. SL9 is clamp (top of APA scale, not global top)."""
    # Map 1→10th %ile, 9→90th %ile (SL9 ≠ 100)
    if sl <= 1:
        return 10.0
    if sl >= 9:
        return 90.0
    return 10.0 + (sl - 1) * (80.0 / 8)


def _fargo_to_percentile(f: int) -> float:
    """FargoRate 0-800 → percentile. 800 is high but not absolute top."""
    # Map 0→5th %ile, 800→95th %ile
    if f <= 0:
        return 5.0
    if f >= 800:
        return 95.0
    return 5.0 + (f / 800.0) * 90.0


def blend_to_clr(apa8: int | None, apa9: int | None, fargorate: int | None, extra: list | None = None) -> int:
    """Blend APA8, APA9, Fargo, custom to CLR using percentile analogy.
    APA clamps at SL7/SL9 (not global top). Returns internal 0-100000. Display = //1000.
    """
    percentiles = []
    if apa8 is not None and 2 <= apa8 <= 7:
        percentiles.append(_apa8_to_percentile(apa8))
    if apa9 is not None and 1 <= apa9 <= 9:
        percentiles.append(_apa9_to_percentile(apa9))
    if fargorate is not None and 0 <= fargorate <= 800:
        percentiles.append(_fargo_to_percentile(fargorate))
    if extra:
        for v in extra:
            if isinstance(v, (int, float)) and 0 <= v <= CLR_MAX_INTERNAL:
                percentiles.append(v / (CLR_MAX_INTERNAL / 100.0))  # custom already in CLR internal → treat as percentile
    if not percentiles:
        return 50000  # 50th percentile
    avg_p = sum(percentiles) / len(percentiles)
    return int(max(0, min(CLR_MAX_INTERNAL, avg_p * (CLR_MAX_INTERNAL / 100.0))))


def _convert_custom_rating(rating: float, scale_min: float, scale_max: float) -> int:
    """Map custom league rating (min..max) to percentile, then CLR internal 0-100000."""
    if scale_max <= scale_min:
        return 50000
    t = (rating - scale_min) / (scale_max - scale_min)
    pct = max(5.0, min(95.0, 5.0 + t * 90.0))  # 5th-95th percentile band
    return int(pct * (CLR_MAX_INTERNAL / 100.0))


def _extract_ratings_from_league_affiliations(affiliations: list) -> tuple:
    """Extract (apa8, apa9, fargorate, custom_values) from league_affiliations."""
    apa8 = apa9 = fargorate = None
    custom_vals = []
    for a in affiliations or []:
        if not isinstance(a, dict):
            continue
        league = a.get("league")
        if league == "apa":
            mid = a.get("member_id")
            if mid and str(mid).strip():
                if a.get("apa8") is not None:
                    try:
                        v = int(a["apa8"])
                        if 2 <= v <= 7:
                            apa8 = v
                    except (ValueError, TypeError):
                        pass
                if a.get("apa9") is not None:
                    try:
                        v = int(a["apa9"])
                        if 1 <= v <= 9:
                            apa9 = v
                    except (ValueError, TypeError):
                        pass
        elif league == "fargo":
            mid = a.get("member_id")
            if mid and str(mid).strip():
                try:
                    v = int(a.get("rating", 0))
                    if 0 <= v <= 800:
                        fargorate = v
                except (ValueError, TypeError):
                    pass
        elif league == "custom":
            try:
                r = float(a.get("rating", 0))
                mn = float(a.get("scale_min", 0))
                mx = float(a.get("scale_max", 100))
                if mn < mx:
                    custom_vals.append(_convert_custom_rating(r, mn, mx))
            except (ValueError, TypeError):
                pass
    return (apa8, apa9, fargorate, custom_vals)


def get_team_ratings(db: Session, team_id: str) -> dict:
    """Get ratings for a team's player. clr returned as display value (0-100)."""
    player_id = get_team_player_id(db, team_id)
    if not player_id:
        return {}
    m = get_player_ratings_map(db, player_id)
    clr_raw = m.get("clr")
    clr_display = clr_to_display(clr_raw)
    return {
        "apa8": m.get("apa8b"),
        "apa9": m.get("apa9b"),
        "fargorate": m.get("fargorate"),
        "clr": clr_display,
    }


def _match_race_from_clr(clr: int | float | None) -> int:
    """Race to win = ceil(2 + 0.08 * CLR). E.g. CLR 25 -> 4, CLR 85 -> 9."""
    import math
    if clr is None:
        return 3  # default for unknown rating
    val = 2 + 0.08 * float(clr)
    return max(2, min(15, math.ceil(val)))


def _proposed_datetime_from_profiles(db: Session, player_a_id: str, player_b_id: str) -> str | None:
    """Find next overlapping availability from both profiles' schedule whitelists. Returns ISO datetime or None."""
    import datetime
    import json
    prof_a = db.execute(
        text("SELECT schedule_slots FROM circuitleagues.profile WHERE player_id = :pid"),
        {"pid": player_a_id},
    ).fetchone()
    prof_b = db.execute(
        text("SELECT schedule_slots FROM circuitleagues.profile WHERE player_id = :pid"),
        {"pid": player_b_id},
    ).fetchone()
    if not prof_a or not prof_b:
        return None
    for raw in (prof_a[0], prof_b[0]):
        if not raw:
            return None
    slots_a = prof_a[0] if isinstance(prof_a[0], dict) else (json.loads(prof_a[0]) if prof_a[0] else {})
    slots_b = prof_b[0] if isinstance(prof_b[0], dict) else (json.loads(prof_b[0]) if prof_b[0] else {})
    wl_a = slots_a.get("whitelist") or []
    wl_b = slots_b.get("whitelist") or []
    # Build overlapping (weekday, start_minutes, end_minutes). weekday 0=Sun..6=Sat
    def to_minutes(hhmm: str) -> int:
        parts = str(hhmm or "00:00").split(":")
        h, m = int(parts[0]) if parts else 0, int(parts[1]) if len(parts) > 1 else 0
        return h * 60 + m

    overlaps = []  # (weekday, start_min, end_min)
    for sa in wl_a:
        wds_a = set(sa.get("weekdays") or [])
        start_a = to_minutes(sa.get("start"))
        end_a = to_minutes(sa.get("end"))
        for sb in wl_b:
            wds_b = set(sb.get("weekdays") or [])
            start_b = to_minutes(sb.get("start"))
            end_b = to_minutes(sb.get("end"))
            for wd in wds_a & wds_b:
                lo = max(start_a, start_b)
                hi = min(end_a, end_b)
                if lo < hi:
                    overlaps.append((wd, lo, hi))
    if not overlaps:
        return None
    # Map our weekday (0=Sun) to Python weekday (0=Mon, 6=Sun)
    tz = datetime.timezone.utc
    now = datetime.datetime.now(tz)
    for d in range(14):
        cand = now + datetime.timedelta(days=d)
        py_wd = cand.weekday()  # Mon=0 .. Sun=6
        our_wd = (py_wd + 1) % 7  # our 0=Sun: Sun=6->0, Mon=0->1, ...
        for wd, start_min, end_min in overlaps:
            if wd != our_wd:
                continue
            h, m = start_min // 60, start_min % 60
            dt = cand.replace(hour=h, minute=m, second=0, microsecond=0)
            if dt >= now:
                return _iso_datetime(dt)
    return None


def get_team_profile_gender(db: Session, team_id: str) -> str | None:
    """Get gender from team's player profile for avatar selection."""
    player_id = get_team_player_id(db, team_id)
    if not player_id:
        return None
    try:
        r = db.execute(
            text("SELECT gender FROM circuitleagues.profile WHERE player_id = :pid"),
            {"pid": player_id},
        ).fetchone()
        return str(r[0]) if r and r[0] else None
    except Exception:
        return None


def ensure_proposed_matches(db: Session, team_id: str, limit: int = 6) -> list:
    """Ensure proposed matches exist for the team; create from pool if not. Returns list of proposed matches.
    Pairs with other teams (singles, excluding self). Creates match records with state='proposed'.
    """
    import datetime
    from uuid import uuid4
    existing = db.execute(
        text("""
            SELECT m.match_id, m.team_a_id, m.team_b_id, ta.name, tb.name, m.created_at
            FROM circuitleagues.match m
            JOIN circuitleagues.team ta ON m.team_a_id = ta.team_id
            JOIN circuitleagues.team tb ON m.team_b_id = tb.team_id
            WHERE (m.team_a_id = :tid OR m.team_b_id = :tid) AND m.state = 'proposed'
            ORDER BY m.created_at ASC
        """),
        {"tid": team_id},
    ).fetchall()
    if existing:
        result = []
        for r in existing:
            ta_id, tb_id = str(r[1]), str(r[2])
            ratings_a = get_team_ratings(db, ta_id)
            ratings_b = get_team_ratings(db, tb_id)
            clr_a = ratings_a.get("clr")
            clr_b = ratings_b.get("clr")
            pa_id = get_team_player_id(db, ta_id)
            pb_id = get_team_player_id(db, tb_id)
            proposed_dt = _proposed_datetime_from_profiles(db, pa_id, pb_id) if (pa_id and pb_id) else None
            result.append({
                "match_id": str(r[0]),
                "team_a_id": ta_id,
                "team_b_id": tb_id,
                "team_a_name": r[3],
                "team_b_name": r[4],
                "created_at": _iso_datetime(r[5]),
                "team_a_ratings": {"clr": clr_a},
                "team_b_ratings": {"clr": clr_b},
                "match_race_a": _match_race_from_clr(clr_a),
                "match_race_b": _match_race_from_clr(clr_b),
                "proposed_datetime": proposed_dt,
                "team_a_gender": get_team_profile_gender(db, ta_id),
                "team_b_gender": get_team_profile_gender(db, tb_id),
            })
        return result
    # Get other teams (singles: team of 1), excluding self and External Opponent
    others = db.execute(
        text("""
            SELECT t.team_id, t.name FROM circuitleagues.team t
            JOIN circuitleagues.team_member tm ON t.team_id = tm.team_id
            WHERE t.team_id != :tid AND t.team_id != 'cccccccc-0000-4000-8000-000000000000'
            GROUP BY t.team_id, t.name HAVING COUNT(*) = 1
            LIMIT :lim
        """),
        {"tid": team_id, "lim": limit},
    ).fetchall()
    my_name_row = db.execute(
        text("SELECT name FROM circuitleagues.team WHERE team_id = :tid"),
        {"tid": team_id},
    ).fetchone()
    my_name = my_name_row[0] if my_name_row else "You"
    created = []
    for ot_id, ot_name in others:
        mid = str(uuid4())
        # Alternate who is team_a vs team_b for variety
        if len(created) % 2 == 0:
            ta_id, tb_id, ta_name, tb_name = team_id, str(ot_id), my_name, ot_name
        else:
            ta_id, tb_id, ta_name, tb_name = str(ot_id), team_id, ot_name, my_name
        db.execute(
            text("""
                INSERT INTO circuitleagues.match (match_id, rivalry_id, team_a_id, team_b_id, rating_type, state, created_at, updated_at)
                VALUES (:mid, NULL, :ta, :tb, 'fargorate', 'proposed', now(), now())
            """),
            {"mid": mid, "ta": ta_id, "tb": tb_id},
        )
        now_iso = _iso_datetime(datetime.datetime.now(datetime.timezone.utc))
        ratings_a = get_team_ratings(db, ta_id)
        ratings_b = get_team_ratings(db, tb_id)
        clr_a, clr_b = ratings_a.get("clr"), ratings_b.get("clr")
        pa_id = get_team_player_id(db, ta_id)
        pb_id = get_team_player_id(db, tb_id)
        proposed_dt = _proposed_datetime_from_profiles(db, pa_id, pb_id) if (pa_id and pb_id) else None
        created.append({
            "match_id": mid,
            "team_a_id": ta_id,
            "team_b_id": tb_id,
            "team_a_name": ta_name,
            "team_b_name": tb_name,
            "created_at": now_iso,
            "team_a_ratings": {"clr": clr_a},
            "team_b_ratings": {"clr": clr_b},
            "match_race_a": _match_race_from_clr(clr_a),
            "match_race_b": _match_race_from_clr(clr_b),
            "proposed_datetime": proposed_dt,
            "team_a_gender": get_team_profile_gender(db, ta_id),
            "team_b_gender": get_team_profile_gender(db, tb_id),
        })
    return created


def get_profile(db: Session, player_id: str) -> dict | None:
    """Get profile for a player. Merges CLR from ratings. Returns None if no profile row or table missing."""
    import json
    try:
        r = db.execute(
            text("""
                SELECT full_name, name_aliases, league_info, date_of_birth, gender, zip_code,
                       COALESCE(schedule_slots, '{"whitelist":[],"blacklist":[]}'::jsonb),
                       preferred_formats, avoid_formats,
                       skill_range_plus_minus, match_frequency, profile_seen, created_at, updated_at,
                       distance_willing_to_travel, profile_picture_url
                FROM circuitleagues.profile WHERE player_id = :pid
            """),
            {"pid": player_id},
        ).fetchone()
    except Exception:
        return None  # Table may not exist (migration 009 not run)
    if not r:
        return None
    try:
        aliases = list(r[1]) if r[1] else []
        raw_li = r[2]
        if isinstance(raw_li, list):
            league_info = raw_li
        elif isinstance(raw_li, dict):
            league_info = [raw_li]
        elif isinstance(raw_li, str) and raw_li:
            try:
                parsed = json.loads(raw_li)
                league_info = parsed if isinstance(parsed, list) else []
            except (json.JSONDecodeError, TypeError):
                league_info = []
        else:
            league_info = []
        schedule_slots_raw = r[6] if len(r) > 6 else None
        if isinstance(schedule_slots_raw, dict):
            schedule_slots = schedule_slots_raw
        elif schedule_slots_raw:
            try:
                schedule_slots = json.loads(schedule_slots_raw) if isinstance(schedule_slots_raw, str) else {"whitelist": [], "blacklist": []}
            except (json.JSONDecodeError, TypeError):
                schedule_slots = {"whitelist": [], "blacklist": []}
        else:
            schedule_slots = {"whitelist": [], "blacklist": []}
        pref_fmt = list(r[7]) if len(r) > 7 and r[7] else []
        avoid_fmt = list(r[8]) if len(r) > 8 and r[8] else []
        skill_range = r[9] if len(r) > 9 else None
        match_freq = r[10] if len(r) > 10 else None
        profile_seen_val = bool(r[11]) if len(r) > 11 else False
        created = _iso_datetime(r[12]) if len(r) > 12 else None
        updated = _iso_datetime(r[13]) if len(r) > 13 else None
        distance_travel = r[14] if len(r) > 14 else None
        profile_picture_url = r[15] if len(r) > 15 else None
        clr_raw = get_player_ratings_map(db, player_id).get("clr")
        clr = clr_to_display(clr_raw)
        return {
            "full_name": r[0],
            "name_aliases": aliases,
            "league_affiliations": league_info,
            "date_of_birth": r[3].isoformat() if r[3] else None,
            "gender": r[4],
            "zip_code": r[5],
            "schedule_slots": schedule_slots,
            "distance_willing_to_travel": distance_travel,
            "profile_picture_url": profile_picture_url,
            "preferred_formats": pref_fmt,
            "avoid_formats": avoid_fmt,
            "skill_range_plus_minus": skill_range,
            "match_frequency": match_freq,
            "profile_seen": profile_seen_val,
            "clr": clr,
            "created_at": created,
            "updated_at": updated,
        }
    except Exception:
        return None


def upsert_profile(
    db: Session,
    player_id: str,
    *,
    full_name: str | None = None,
    name_aliases: list | None = None,
    league_affiliations: list | None = None,
    date_of_birth: str | None = None,
    gender: str | None = None,
    zip_code: str | None = None,
    distance_willing_to_travel: int | None = None,
    profile_picture_url: str | None = None,
    schedule_slots: dict | None = None,
    preferred_formats: list | None = None,
    avoid_formats: list | None = None,
    skill_range_plus_minus: int | None = None,
    match_frequency: str | None = None,
    profile_seen: bool | None = None,
) -> None:
    """Insert or update profile. Caller must commit. When league_affiliations provided, updates CLR."""
    import json
    db.execute(
        text("""
            INSERT INTO circuitleagues.profile (player_id)
            VALUES (:pid)
            ON CONFLICT (player_id) DO NOTHING
        """),
        {"pid": player_id},
    )
    updates = []
    params = {"pid": player_id}
    if full_name is not None:
        updates.append("full_name = :full_name")
        params["full_name"] = full_name or None
    if name_aliases is not None:
        updates.append("name_aliases = :name_aliases")
        params["name_aliases"] = name_aliases
    if league_affiliations is not None:
        updates.append("league_info = CAST(:league_affiliations AS jsonb)")
        params["league_affiliations"] = json.dumps(league_affiliations)
        # Update CLR from league ratings
        apa8, apa9, fargo, custom_vals = _extract_ratings_from_league_affiliations(league_affiliations)
        clr = blend_to_clr(apa8, apa9, fargo, custom_vals if custom_vals else None)
        upsert_player_rating(db, player_id, "clr", clr)
        if apa8 is not None:
            upsert_player_rating(db, player_id, "apa8b", apa8)
        if apa9 is not None:
            upsert_player_rating(db, player_id, "apa9b", apa9)
        if fargo is not None:
            upsert_player_rating(db, player_id, "fargorate", fargo)
    if date_of_birth is not None:
        updates.append("date_of_birth = CAST(:dob AS date)")
        params["dob"] = date_of_birth if date_of_birth else None
    if gender is not None:
        updates.append("gender = :gender")
        params["gender"] = gender or None
    if zip_code is not None:
        updates.append("zip_code = :zip_code")
        params["zip_code"] = zip_code or None
    if distance_willing_to_travel is not None:
        updates.append("distance_willing_to_travel = :distance_willing_to_travel")
        params["distance_willing_to_travel"] = distance_willing_to_travel
    if profile_picture_url is not None:
        updates.append("profile_picture_url = :profile_picture_url")
        params["profile_picture_url"] = profile_picture_url or None
    if schedule_slots is not None:
        updates.append("schedule_slots = CAST(:schedule_slots AS jsonb)")
        params["schedule_slots"] = json.dumps(schedule_slots)
    if preferred_formats is not None:
        updates.append("preferred_formats = :preferred_formats")
        params["preferred_formats"] = preferred_formats
    if avoid_formats is not None:
        updates.append("avoid_formats = :avoid_formats")
        params["avoid_formats"] = avoid_formats
    if skill_range_plus_minus is not None:
        updates.append("skill_range_plus_minus = :skill_range_plus_minus")
        params["skill_range_plus_minus"] = skill_range_plus_minus
    if match_frequency is not None:
        updates.append("match_frequency = :match_frequency")
        params["match_frequency"] = match_frequency or None
    if profile_seen is not None:
        updates.append("profile_seen = :profile_seen")
        params["profile_seen"] = profile_seen
    if not updates:
        return
    updates.append("updated_at = now()")
    db.execute(
        text(f"""
            UPDATE circuitleagues.profile
            SET {', '.join(updates)}
            WHERE player_id = :pid
        """),
        params,
    )
    set_onboarding_complete(db, player_id)


def insert_match_player_ratings(
    db: Session, match_id: str, team_a_id: str, team_b_id: str, rating_type: str
) -> None:
    """Insert frozen ratings for both teams. Uses 0 if no rating on file. Caller must commit."""
    pa = get_team_player_id(db, team_a_id)
    pb = get_team_player_id(db, team_b_id)
    if pa:
        ra = get_player_rating(db, pa, rating_type)
        db.execute(
            text("""
                INSERT INTO circuitleagues.match_player_rating (match_id, team_id, player_id, rating)
                VALUES (:mid, :tid, :pid, :r)
            """),
            {"mid": match_id, "tid": team_a_id, "pid": pa, "r": ra},
        )
    if pb:
        rb = get_player_rating(db, pb, rating_type)
        db.execute(
            text("""
                INSERT INTO circuitleagues.match_player_rating (match_id, team_id, player_id, rating)
                VALUES (:mid, :tid, :pid, :r)
            """),
            {"mid": match_id, "tid": team_b_id, "pid": pb, "r": rb},
        )
