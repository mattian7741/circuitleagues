# CircuitLeagues MVP — Viral, Low-Barrier Entry

**Version:** 0.1  
**Status:** Draft  
**Related:** [FUNCTIONAL_SPECIFICATION.md](./FUNCTIONAL_SPECIFICATION.md), [BACKLOG.md](./BACKLOG.md)

---

## 1. Core Proposition

**When you finish a match, snap the score. The rest happens.**

One action. One photo. No forms, no manual entry. The app ingests the data, updates your profile, generates stats, surfaces areas to work on, and feeds your Read. Overhead approaches zero; payoff is immediate.

This workflow is the **score submission agent** that feeds the full league model later. Build it first; everything else builds on it.

**Pricing context:** The overall product positions **individual circuit** access at **free** or **low subscription**, with **league participation** as **premium** priced **below typical APA/Fargo league fees**. MVP capture flows align with low-friction entry; billing is deferred (see [FUNCTIONAL_SPECIFICATION.md](./FUNCTIONAL_SPECIFICATION.md) §1.3a).

---

## 2. User Experience

### 2.1 Primary Flow

1. Match ends.
2. User opens app, taps camera, snaps the score sheet (APA, Fargo, or similar).
3. App extracts score via OCR; pre-fills for confirmation.
4. User confirms (or corrects) with one tap.
5. Match is recorded. Profile updates. Stats generate. Read refreshes.
6. User sees: rating, stats, qualitative assessment, areas to work on.

*Manual entry remains as fallback when no score sheet exists.*

### 2.2 What the User Gets

| Element | Purpose |
|---------|---------|
| **Match record** | Every match in one place; history that persists. |
| **Rating** | CLR (and derived CLR for non-CL opponents); blended, improves over time. |
| **Stats** | Moneyball-style, outcome-correlated: closing rate, comeback rate, consistency, trend. |
| **Read** | Qualitative assessment: "Improving", "Closer", "Struggles from behind", etc. |
| **Areas to work on** | Actionable, pattern-derived suggestions. Feels educational. |

---

## 3. Design Principles

### 3.1 Viral, Low-Barrier

- **Minimal friction:** Snap → confirm. No signup wall for first-touch; identity retrofitted.
- **Opponent in the graph:** Recording a match creates presence for the opponent. They discover they exist; curiosity and ownership pull them in.
- **Shareable:** Stats and Read are shareable. "What's your Read?" drives discovery.
- **Hook:** "You're already on the board. Claim it." Not "join us" — "see what's yours."

### 3.2 Ego-Fed

- Stats and Read feed identity. Aspiring players engage because it's about *them*.
- Personalized narrative > raw number. "You close well" beats "Rating: 420."
- Improvement signal matters. "Am I getting better?" — the app answers.
- Shareability is ego-driven: people show off their Read, their stats, their trajectory.

### 3.3 Flashy (Classy, but Flashy)

- **Index on visual impact.** Stats and Read should feel premium, designed, share-worthy.
- Clean, confident typography. Charts that pop. Cards that look good in a screenshot.
- Not gimmicky — classy. But undeniably *present*. Something you'd post.

### 3.4 Educational

- "Areas to work on" surfaces patterns: "You drop leads in race-to-5; focus on closing."
- Stats are explained simply. User learns what matters (outcome-correlation).
- Feels like coaching, not just data dump. Improvement-oriented framing.

---

## 4. Stats Layer (Moneyball Approach)

Stats need not be philosophically pure. They need to **correlate with outcomes** and be **interesting**.

### 4.1 Bitset-Derived (No Extra Capture)

| Stat | Source | Signal |
|------|--------|--------|
| **Closing rate** | Wins when score within 1 of race | Clutch, nerves |
| **Comeback rate** | Wins from behind | Resilience |
| **Collapse rate** | Losses from ahead | Choke tendency |
| **Consistency** | Variance in score differentials | Stability |
| **vs. expectation** | Wins vs higher-rated opponents | Over/underperforming |
| **Trend** | Rolling win rate over time | Improving / plateauing / slipping |

### 4.2 Qualitative Labels (Read)

Derived from thresholds on the above. Examples:

- **Closer** — High closing rate
- **Comeback artist** — High comeback rate
- **Struggles from ahead** — High collapse rate
- **Improving** — Positive trend
- **Underdog** — Outperforming rating vs stronger opponents

Narrative snippets complete the Read: "Your consistency is improving." "You close when it matters."

### 4.3 Areas to Work On

Pattern-derived, actionable. Examples:

- "You've dropped 3 of your last 5 when leading late. Work on closing."
- "Your comeback rate is strong; keep the pressure on from behind."
- "Performance vs higher-rated opponents is improving."

---

## 5. Viral Mechanics

### 5.1 Opponent Presence

When you record a match with someone (APA #, Fargo ID, or identified opponent), the system creates a **provisional presence** for them: match(es), record, rating.

They discover this via:
- Shareable match receipt (link you send)
- Search ("search your name")
- Being recorded again by someone else

**Hook:** "Your opponent documented the match. Your record exists. Come see it — and claim it."

### 5.2 Asymmetric Attestation (Optional Enhancement)

"I beat John 5–2" is your version. John can confirm or correct. The match is provisional until both attest. Pull: "Matt recorded this. Confirm or correct?"

### 5.3 Shareable Read

"My CL Read" — a card with stats, labels, narrative. Shareable link or image. Others tap, see theirs is empty or stale. "Get your Read" — they record a match.

---

## 6. Out of Scope (This MVP)

- Rivalry, marketplace, next-match, discovery flows
- Live scoring / active session
- Programs overlay, standings, league structure
- Venues, seasons, divisions
- Payments, registration

*These build on the score-submission agent and the data it produces.*

---

## 7. Success Criteria

| Criterion | Measure |
|-----------|---------|
| **Friction** | Snap → confirm in < 10 seconds. |
| **Engagement** | Users return to see stats/Read after recording. |
| **Viral** | Opponents discover presence and claim/verify. |
| **Shareability** | Read/stats shared; recipients engage. |
| **Educational feel** | Users report "areas to work on" as useful. |
| **Flashy** | Read/stats feel premium, post-worthy. |

---

## 8. Technical Slice

1. **Camera/screenshot capture** → OCR → encoded string (same format as manual)
2. **Match record** (existing)
3. **Opponent identity capture** (APA #, Fargo ID when known)
4. **CLR / derived CLR** (existing spec)
5. **Stats engine** (bitset-derived signals)
6. **Read generator** (labels + narrative)
7. **Areas to work on** (pattern-derived suggestions)
8. **Shareable Read** (card, link)

Manual entry remains throughout as fallback.

---

*Document ends.*
