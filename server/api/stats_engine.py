"""
Stats and Read engine. Bitset-derived signals (Moneyball approach).
Computes from match list for a given team_id.
"""

from typing import Any


def _popcount(n: int) -> int:
    return bin(n & 0xFFFFFFFF).count("1")


def compute_stats(matches: list[dict], team_id: str) -> dict[str, Any]:
    """
    Compute stats and Read from matches where team_id participates.
    matches: list with match_id, team_a_id, team_b_id, score, race_a, race_b, created_at
    """
    my_matches: list[dict] = []
    for m in matches:
        ta, tb = m.get("team_a_id"), m.get("team_b_id")
        if ta != team_id and tb != team_id:
            continue
        score = int(m.get("score") or 0)
        ra = m.get("race_a") or 5
        rb = m.get("race_b") or 5
        if not isinstance(ra, int):
            ra = int(ra) if ra else 5
        if not isinstance(rb, int):
            rb = int(rb) if rb else 5
        my_wins = _popcount(score) if ta == team_id else (score.bit_length() - _popcount(score)) if score else 0
        opp_wins = (score.bit_length() - _popcount(score)) if ta == team_id else _popcount(score)
        total = score.bit_length() if score else 0
        race_reached = my_wins >= ra or opp_wins >= rb
        race_me = ra if ta == team_id else rb
        race_opp = rb if ta == team_id else ra
        my_matches.append({
            "my_wins": my_wins,
            "opp_wins": opp_wins,
            "race_me": race_me,
            "race_opp": race_opp,
            "total_games": total,
            "won": my_wins >= race_me,
            "was_team_a": ta == team_id,
            "score": score,
        })

    if not my_matches:
        return {
            "match_count": 0,
            "win_rate": 0.0,
            "closing_rate": None,
            "comeback_rate": None,
            "collapse_rate": None,
            "consistency": None,
            "trend": "insufficient_data",
            "labels": [],
            "narrative": "Record a few matches to get your Read.",
            "areas_to_work_on": [],
        }

    wins = sum(1 for m in my_matches if m["won"])
    win_rate = wins / len(my_matches)

    # Closing: wins when within 1 of race
    closing_situations = []
    for m in my_matches:
        my_w, opp_w = m["my_wins"], m["opp_wins"]
        rm, ro = m["race_me"], m["race_opp"]
        within_one_me = (rm - my_w) <= 1 and (ro - opp_w) <= 1
        if within_one_me and (my_w == rm or opp_w == ro):
            closing_situations.append(m["won"])
    closing_rate = sum(closing_situations) / len(closing_situations) if closing_situations else None

    # Comeback: won the match and at some point trailed
    def ever_trailed(score: int, was_a: bool, total: int) -> bool:
        my_curr, opp_curr = 0, 0
        for i in range(total):
            bit = (score >> i) & 1
            if (was_a and bit) or (not was_a and not bit):
                my_curr += 1
            else:
                opp_curr += 1
            if my_curr < opp_curr:
                return True
        return False

    # Collapse: lost the match and at some point led
    def ever_ahead(score: int, was_a: bool, total: int) -> bool:
        my_curr, opp_curr = 0, 0
        for i in range(total):
            bit = (score >> i) & 1
            if (was_a and bit) or (not was_a and not bit):
                my_curr += 1
            else:
                opp_curr += 1
            if my_curr > opp_curr:
                return True
        return False

    comeback_wins = [m for m in my_matches if m["won"] and ever_trailed(m["score"], m["was_team_a"], m["total_games"])]
    comeback_rate = len(comeback_wins) / len([m for m in my_matches if m["won"]]) if wins else None

    collapse_losses = [m for m in my_matches if not m["won"] and ever_ahead(m["score"], m["was_team_a"], m["total_games"])]
    collapse_rate = len(collapse_losses) / (len(my_matches) - wins) if (len(my_matches) - wins) > 0 else None

    # Consistency: variance of score differentials
    diffs = [m["my_wins"] - m["opp_wins"] for m in my_matches]
    avg_diff = sum(diffs) / len(diffs)
    variance = sum((d - avg_diff) ** 2 for d in diffs) / len(diffs)
    consistency = 1.0 / (1.0 + variance) if variance else 1.0

    # Trend: recent vs older win rate
    mid = len(my_matches) // 2
    recent = my_matches[:mid] if mid else my_matches
    older = my_matches[mid:]
    recent_wr = sum(1 for m in recent if m["won"]) / len(recent) if recent else 0
    older_wr = sum(1 for m in older if m["won"]) / len(older) if older else 0
    trend = "improving" if recent_wr > older_wr + 0.1 else ("slipping" if older_wr > recent_wr + 0.1 else "steady")

    labels = []
    if closing_rate is not None and closing_rate >= 0.6:
        labels.append("Closer")
    if comeback_rate is not None and comeback_rate >= 0.5:
        labels.append("Comeback artist")
    if collapse_rate is not None and collapse_rate >= 0.5:
        labels.append("Struggles from ahead")
    if trend == "improving":
        labels.append("Improving")
    elif trend == "slipping":
        labels.append("Needs focus")

    narrative_parts = []
    if trend == "improving":
        narrative_parts.append("Your consistency is improving.")
    if closing_rate is not None and closing_rate >= 0.6:
        narrative_parts.append("You close when it matters.")
    if comeback_rate is not None and comeback_rate >= 0.5:
        narrative_parts.append("You fight back from behind.")
    if collapse_rate is not None and collapse_rate >= 0.5:
        narrative_parts.append("Work on holding leads.")
    narrative = " ".join(narrative_parts) if narrative_parts else f"Win rate: {win_rate:.0%}. Record more matches for a fuller Read."

    areas = []
    if collapse_rate is not None and collapse_rate >= 0.4:
        areas.append("You've dropped leads late. Focus on closing when ahead.")
    if comeback_rate is not None and comeback_rate >= 0.6:
        areas.append("Your comeback rate is strong. Keep the pressure on from behind.")
    if trend == "improving":
        areas.append("Performance is trending up. Keep it going.")
    if trend == "slipping" and len(my_matches) >= 5:
        areas.append("Recent form has dipped. Consistency will improve with more matches.")
    if not areas:
        areas.append("Record more matches for personalized areas to work on.")

    return {
        "match_count": len(my_matches),
        "win_rate": round(win_rate, 3),
        "closing_rate": round(closing_rate, 3) if closing_rate is not None else None,
        "comeback_rate": round(comeback_rate, 3) if comeback_rate is not None else None,
        "collapse_rate": round(collapse_rate, 3) if collapse_rate is not None else None,
        "consistency": round(consistency, 3),
        "trend": trend,
        "labels": labels,
        "narrative": narrative,
        "areas_to_work_on": areas,
    }
