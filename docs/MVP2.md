# CircuitLeagues MVP2 — Matchmaking as the Entry Point

**Version:** 0.1  
**Status:** Draft  
**Related:** [MVP.md](./MVP.md), [FUNCTIONAL_SPECIFICATION.md](./FUNCTIONAL_SPECIFICATION.md), [BACKLOG.md](./BACKLOG.md)

---

## 1. Strategic Pivot

**Problem:** Players won't put effort into uploading score data unless they're already immersed in the ecosystem. Data capture is the bottleneck—but asking for capture upfront creates a barrier.

**Insight:** The lowest-barrier-to-entry vehicle for immersion is not "record your matches" but "get matches." Give people what they want (games) first; data capture follows.

**MVP2 is the entry point.** Not a hookup gimmick—a guided journey through the network that builds a track record and structures into competition.

**Commercial positioning (directional):** The **individual circuit** (discovery, proposed matches, personal track) targets a **free tier** and/or a **small monthly or annual subscription**. **League participation** inside CircuitLeagues is a **premium** offering, intentionally **cheaper than typical APA or Fargo league fees** so players can afford structured play alongside or instead of legacy leagues.

---

## 2. Core Proposition

**"Tinder for pool"** — but more than that.

The app connects pool players who want to play with multiple partners. It doesn't stop at matchmaking. It **guides you through the network**, round-robinning you through other players to establish a track record. You can adjust schedules, reject matches, add matches—but mostly you show up at your scheduled matches. All stats and scores are collected as part of the process. No OCR, no manual entry, no integrations. Both players are in-app; result capture is automatic.

Then we **structure those matches into a format**—rounds, standings, brackets—and progress toward **finals structures, prizes, nationals**. The path from "find a game" to "compete at scale" is built in.

---

## 3. User Experience

### 3.1 Primary Flow

1. **Sign up** — Minimal identity; you want to play.
2. **Matchmaking** — Swipe/match with other players looking for games. Or the network proposes a schedule from the pool.
3. **Schedule** — App builds a proposed match calendar. You adjust, reject, add. Mostly you accept.
4. **Show up** — You go to your scheduled match. Both players are CL users.
5. **Play** — Match happens.
6. **Capture** — Post-match: one or both confirm result. Score flows in. No friction.
7. **Repeat** — Next match, next opponent. Round-robin through the network.
8. **Track record** — Matches accumulate. Stats and Read build automatically.
9. **Structure** — Matches coalesce into format: rounds, standings, brackets.
10. **Advance** — Finals. Prizes. Nationals.

### 3.2 What Makes This Work

| Element | Purpose |
|---------|---------|
| **Immersed by design** | You're in the app to get games. You don't "opt in" to data capture—you're already there. |
| **Automatic capture** | Both players in-app; co-confirm or simple prompt. No OCR, no integrations. |
| **Guided round-robin** | The network routes you through opponents. You're not choosing ad hoc—you're following a structure. |
| **Track record** | Purpose is to establish a body of work. Stats, Read, rating—all derived from matches you played because CL put them in front of you. |
| **Progressive structure** | Matches → format → finals → prizes → nationals. The arc is built in. |

---

## 4. Focus: Singles Play

**Singles first.** An untapped market.

- Leagues (APA, BCA, etc.) are team-focused. Singles play is underserved.
- One-on-one: clear result, both players confirmed, simple flow.
- No team politics, handicaps, or roster management. Just you and an opponent.
- League play is deferred. Get singles right; add teams and league overlay later.

---

## 5. Data Capture: Built-In, Not Asked

In MVP (snap/OCR), the user does work to capture. In MVP2, capture is a **byproduct**:

- Match is scheduled in-app.
- Both players are CL users.
- Post-match: confirm result (or co-confirm).
- Score, bitset, race—all captured. Stats engine runs. Read updates.

**No manual entry. No snap. No integrations.** The match was a CL match from the start.

Thin-data integrations (Challonge, league export, SMS) remain options for users who *also* play outside the CL network. But the core loop captures rich data by design.

---

## 6. Progression Arc

### Phase 1: Matchmaking + Round-Robin
- Find partners. Schedule matches. Show up. Capture.
- Build track record. Stats. Read.

### Phase 2: Structured Format
- Matches coalesce into rounds, standings, brackets.
- Format emerges from the network's activity.

### Phase 3: Finals, Prizes, Nationals
- Top of bracket advances. Prizes. Path to nationals.
- Full competition structure on top of the matchmaking foundation.

---

## 7. Relationship to MVP

| MVP | MVP2 |
|-----|------|
| Snap → confirm. Manual entry fallback. | Matchmaking → scheduled match → automatic capture. |
| Viral via opponent presence; "claim your record." | Viral via "get games"; you're in the ecosystem to play. |
| League data (retrospective). | Singles data (prospective, CL-originated). |
| OCR, integrations for thin data. | No capture friction—match is in-app. |

MVP (snap flow, manual entry, Read, stats) remains valid for:
- Users who play outside CL (league, casual, tournaments)
- Retrospective import
- MVP2 users who also play non-CL matches

MVP2 is the **primary entry point**. MVP supports the edges.

---

## 8. Design Principles (Carried Forward)

- **Ego-fed:** Stats, Read, track record. "You're improving." "You close well."
- **Flashy:** Premium, shareable. Post-worthy.
- **Educational:** Areas to work on. Pattern-derived.
- **Low friction:** Show up. Play. Confirm. That's it.

---

## 9. Profile Page

Presented on first login (after onboarding). All fields optional; partial data acceptable. Insufficient data = no scheduling.

**League affiliations (league-aware):**

| League | Structure | Notes |
|--------|-----------|-------|
| APA | member_id, apa8, apa9 | Different rating per format |
| Fargo | member_id, rating | Covers 8b, 9b, 10b |
| Custom | name, format, rating, scale_min, scale_max | One-off with range for conversion |

When league ratings are provided, CLR is derived via percentile-based blend (see [CLR_SPEC.md](./CLR_SPEC.md)). APA clamps at SL7/SL9. Evolving CLR uses wager transfer, robustness dampening, and bell-curve calibration.

**Other profile fields:**

| Field | Purpose |
|-------|---------|
| Full name | APA/Fargo score sheets |
| Name aliases | When Fargo name differs from APA name |
| CLR | Read-only, derived |
| Date of birth | Safety |
| Gender | Matchup avatars; safety warnings for meetups |
| Zip code | Distance matching |
| Schedule slots | Weekday × time painter: whitelist (available) and blacklist (unavailable) |
| Preferred / avoid disciplines | Format whitelist and blacklist |
| Skill level range | Slider: ±n from own CLR; band grows/shrinks |
| Match frequency | Once a week, twice a week, once a month |

User stats are separate (series data). Profile feeds Next Match (TinderView) via ratings and gender for avatars.

---

## 10. Out of Scope (MVP2)

- League play, team structure
- Venues, seasons, divisions (initially)
- Snap flow, OCR (MVP handles that for non-CL matches)
- Marketplace discovery without scheduled structure
- Payments, registration fees (until format/prizes phase)

---

## 11. Success Criteria

| Criterion | Measure |
|----------|---------|
| **Immersion** | Users open app to get matches, not just to log. |
| **Capture rate** | Majority of scheduled matches result in captured scores. |
| **Round-robin flow** | Users complete a round through multiple opponents. |
| **Track record** | Stats and Read build automatically from CL matches. |
| **Progression** | Matches structure into format; users advance toward finals. |
| **Singles focus** | Product serves one-on-one play; leagues deferred. |

---

*Document ends.*
