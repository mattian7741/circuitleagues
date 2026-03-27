# Encoded Score Format

**Status:** Design draft  
**Related:** [FUNCTIONAL_SPECIFICATION.md](./FUNCTIONAL_SPECIFICATION.md) (SUB-07, SUB-09), [BACKLOG.md](./BACKLOG.md)

---

## 1. Principles

- **Tiny dense packet:** Single envelope, highly compressed. Hex preferred over human-readable codes (e.g. `R1WAI3A2B1`) for density.
- **Per-rack encoding:** Each rack gets a small fixed-width block (e.g. 2 hex chars). Concatenate in rack order.
- **MSB = most important:** Leading bits carry the most important data; trailing bits carry optional detail. A match using only the first few bits is valid — more bits = more detail, backward compatible.
- **Context determines meaning:** Bit semantics vary by format (apa8b vs apa9b). Common semantics share bit positions where possible.
- **External opponent = player:** Opponent is always a player. Identity at capture; resolution assigns UUID on the fly.

---

## 2. Required Data

| Data | Notes |
|------|------|
| Rack results (ordered) | Per-rack bitsets, concatenated hex |
| Race per player | raceA, raceB — handicaps (e.g. 4-2 A vs B) |
| Initial breaker | Who broke first (A or B) |
| Player/Team IDs | Team IDs used as bridge for future identity merging |
| Player ratings | Frozen at match time (format-specific) |

---

## 3. Per-Rack Encoding

**Minimal (start here):** 2 hex chars (8 bits) per rack. Only the MSB is used for winner:

| Hex  | Meaning   |
|------|-----------|
| `80` | Player A won |
| `00` | Player B won |

**Extensibility:** Trailing bits carry optional detail (innings, defensive shots, B&R, early 8, etc.). A submission with only winner bits is valid; adding bits adds fidelity without breaking parsers. See §6 for the self-describing structure that wraps match + racks.

---


## 4. Identity: Team IDs and Resolution

- **Team IDs** in the encoded string serve as the bridge for identity.
- Future: players with multiple identities (APA ID, email, etc.) may be merged under a common team ID.
- **Open design:** Team IDs vs a “party proxy” abstraction still under consideration.

**External opponent:**

- Opponent is treated as a player from the start.
- Capture uses whatever identifier is available: name, APA#, Fargo ID, “unknown”, etc.
- Resolution pipeline: lookup or create player, assign UUID.
- No special “external” token; every opponent is a player with a UUID.

---

## 5. Optional Extras (format-dependent)

| Stat | Notes |
|------|-------|
| Innings | Per player |
| Defensive shots | Per player |
| Break-and-runs | Per player |
| Early 8s | Per player |
| … | Context determines bit layout |

---

## 6. Self-Describing Hex Structure

**Fixed-width groups:** Each block is exactly n bits (8, 12, 16, etc.). All groups in a payload use the same n.

**Layout:** `[size][match-block][rack1][rack2][rack3]...`

- **First nibble (4 bits):** Encodes the group size. Tells the parser how many bits each subsequent block is. Enables variable resolution without changing format.
- **Zeroth block (match-level):** Attributes that apply to the whole match, not per-rack (format, raceA, raceB, breaker, etc.).
- **Rack blocks:** One block per rack, in order.

**Examples:**

| String   | Size | Match block | Racks |
|----------|------|-------------|-------|
| `8BCDEFGH` | 8 bits (2 hex) | `8B` | `CD`, `EF`, `GH` (3 racks) |
| `FBCDEFGH` | 16 bits (4 hex) | `FBCD` | `EFGH` (1 rack) |
| `5B123456` | 5 bits | `5B` (01011) | `12`, `34`, `56` → 01100, 01001, 00011, 01000, 10101, ... |

**Size encoding (TBD):** Map first nibble to bits-per-group (e.g. 2→8, 4→16). Binary-friendly sizes (8, 12, 16) preferred.

---

## 7. Opponent Selection Flow (Data Submission UX)

**Trigger:** User taps/clicks "Opponent" in the submission form.

**Child flow (modal/slide-out):**

1. **Form fields** (at least one required, capture as many as possible):
   - APA number
   - Fargo identifier
   - CL identifier (team/player UUID if known)
   - Ratings: APA8, APA9, Fargo, CL (multi-format)

2. **Search:** CL searches for matches:
   - Exact match on ID numbers (APA#, Fargo ID, CL ID)
   - Fuzzy match on ratings

3. **Results:**
   - If one or more matches: present list; user selects the correct player or "None of these"
   - If "None of these" or no matches: create new player record with the entered data; assign UUID; return selection

4. **Return:** Selected player (existing or newly created) is set as opponent; flow closes.

---

## 8. Open Questions

- **Team vs party proxy:** Best abstraction for teams/players and identity merging?
- **Bit layouts:** Define per format (apa8b, apa9b, fargorate) in separate spec sections.
- **Size nibble mapping:** Exact encoding for 8, 12, 16-bit group sizes.
