"""
Parse encoded score string (SUB-07, SUB-09).
Format: {ratingType}|{raceA}|{raceB}|{bitset}
"""

VALID_RATING_TYPES = frozenset({"apa9b", "apa8b", "fargorate"})


def parse_encoded_score(s: str) -> dict:
    """Parse encoded string. Returns {rating_type, race_a, race_b, bitset}. Raises ValueError on invalid."""
    s = s.strip()
    parts = s.split("|")
    if len(parts) != 4:
        raise ValueError("Invalid encoded score: expected ratingType|raceA|raceB|bitset")
    rating_type, race_a_str, race_b_str, bitset_str = parts
    if rating_type not in VALID_RATING_TYPES:
        raise ValueError(f"Invalid rating type: {rating_type}")
    try:
        race_a = int(race_a_str)
    except ValueError:
        raise ValueError(f"Invalid raceA: {race_a_str}") from None
    if race_a < 1:
        raise ValueError(f"Invalid raceA: {race_a}")
    try:
        race_b = int(race_b_str)
    except ValueError:
        raise ValueError(f"Invalid raceB: {race_b_str}") from None
    if race_b < 1:
        raise ValueError(f"Invalid raceB: {race_b}")
    try:
        bitset = int(bitset_str)
    except ValueError:
        raise ValueError(f"Invalid bitset: {bitset_str}") from None
    if bitset < 0:
        raise ValueError(f"Invalid bitset: {bitset}")
    return {"rating_type": rating_type, "race_a": race_a, "race_b": race_b, "bitset": bitset}
