# CircuitLeagues — Functional Specification

**Version:** 0.4  
**Status:** Draft  
**Related:** [PRODUCT_OVERVIEW.md](./PRODUCT_OVERVIEW.md), [PRODUCT_CONTEXT.md](./PRODUCT_CONTEXT.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [USE_CASES.md](./USE_CASES.md), [BACKLOG.md](./BACKLOG.md), [MVP.md](./MVP.md), [MVP2.md](./MVP2.md)  
**Changelog:** v0.4 — Directional commercial model: individual circuit (free / low subscription) vs premium league (below APA/Fargo). v0.3 — Viral component: organic play → install-to-score, cross-visibility, exponential pool growth. v0.2 — Implementation insights from MVP and MVP2.

---

## 1. Scope and Objectives

### 1.1 Purpose

This document defines the functional requirements for CircuitLeagues: a discipline-independent competitive engine. It specifies *what* the system shall do, not *how* it is implemented.

### 1.2 Phase

**Current focus:** Phase 1 — Grassroots viral flex leagues, billiards proof-of-concept. Multi-tenant, enterprise, and full event-driven architecture are deferred.

### 1.3 Out of Scope (this phase)

- Multi-tenancy (tenant_id)
- XOR Track Model / anti-sandbagging mechanics
- Cross-discipline fantasy overlays
- Full ledger sync implementation (offline-first architecture is in scope; sync mechanics deferred)
- Payments, invoices, payouts, registration
- Venues, seasons, divisions, sanctions
- Scoring plugins registry and plugin discovery

### 1.3a Directional commercial model (product strategy; not implemented this phase)

Payments and subscription infrastructure are deferred (see §1.3). The following defines **commercial intent** for when entitlements and billing are in scope:

| Layer | Model | Positioning |
|-------|--------|-------------|
| **Individual circuit** | **Free tier** and/or **small monthly or annual subscription** | Keeps barrier to entry low for singles play, matchmaking, personal track record, and viral uptake. |
| **League participation** | **Premium service** | Structured CircuitLeagues league play (seasons, standings, league mechanics) is paid. **Priced lower than typical APA league fees or FargoRate-affiliated league fees** so players see CL league as accessible vs. incumbents. |

**Requirements (directional only — implementation future):**

| ID | Requirement | Priority |
|----|-------------|----------|
| COMM-01 | The product SHALL support an individual circuit accessible via free tier and/or a small recurring subscription (monthly or annual). | P2 (post-payments) |
| COMM-02 | League participation SHALL be offered as a premium tier, priced below incumbent national/affiliated league dues (APA, Fargo) for comparable season scope where applicable. | P2 (post-payments) |
| COMM-03 | Entitlements (free vs. subscribed vs. league premium) SHALL gate features without requiring a separate “registration” flow beyond identity roundtrip (see IDM-05–06). | P2 (post-payments) |

### 1.4 Design Tenets: Backend Complexity, Frontend Simplicity

CircuitLeagues is a complex backend — logical and governed by strict tenets to ensure it works well. The system **absorbs this complexity on the backend** so that the UX remains as **simple and accessible as possible**. This is a priority: complexity belongs in the engine, not in the user's experience.

| ID | Requirement | Priority |
|----|-------------|----------|
| TENET-01 | The backend SHALL absorb complexity (identity bridge, partial data, derived CLR, programs overlay, etc.); the UX SHALL remain simple and accessible. | P1 |
| TENET-02 | Design and implementation decisions SHALL favor simplicity at the user-facing layer over exposing backend sophistication. | P1 |
| TENET-03 | The system SHALL create the illusion of total free will by presenting the user's **next match** (who, when, where) as a directive to follow, not as a choice to make; the user may refuse, but in most cases they are told what to do. | P1 |

### 1.5 Future Vision (Deferred)

The following are noted for future phases; no detail is specified yet.

| Concept | Description |
|---------|-------------|
| **Loyalty program** | Drives user tokens for participation; rewards engagement. |
| **Immutable ledger** | All matches are entered into a ledger; shared across multiple nodes; immutable record that cannot be tampered with. |
| **Ledger-only architecture** | Possible ultimate solution: no central datastore; all data stored in the shared ledger distributed across the device network. |
| **Ergo / message queue** | The ultimate ledger and distributed data model will communicate using the **Ergo framework** on top of a message queue (e.g., RabbitMQ). Event-based; small data payloads moving frequently to update the distributed ledger. Ergo implementation details are blackbox for this project. |
| **Coin play** | Speculative; may factor into tokens or loyalty mechanics. |

*Full ledger sync is deferred; this section captures the directional intent.*

### 1.6 MVP vs MVP2: Dual Entry Points

CircuitLeagues has evolved two complementary entry points, clarified through MVP and MVP2 development:

| Aspect | MVP (Data Capture) | MVP2 (Matchmaking) |
|--------|--------------------|--------------------|
| **Entry** | Snap score sheet → confirm. Manual entry fallback. | Sign up → profile → get proposed matches. |
| **Viral mechanic** | Opponent presence; "claim your record." | "Get games"; immersed in ecosystem to play. |
| **Data source** | Retrospective (league, casual, tournaments). | Prospective (CL-originated scheduled matches). |
| **Capture friction** | OCR, integrations, manual entry. | Built-in: both players in-app; co-confirm post-match. |
| **Primary use** | Users who play outside CL; retrospective import. | Primary entry point; singles play first. |

**Insight:** Players won't invest in data capture unless already immersed. The lowest-barrier entry is *getting matches*, not *recording matches*. MVP2 is the primary entry point; MVP supports the edges (non-CL matches, retrospective import).

| ID | Requirement | Priority |
|----|-------------|----------|
| ENT-01 | The system SHALL support two entry paths: (a) matchmaking-first (MVP2) for CL-originated matches, and (b) data-capture (MVP) for matches played outside CL. | P1 |
| ENT-02 | Matchmaking SHALL be the primary entry point; data capture (snap, manual) SHALL support users who play outside the CL network. | P1 |
| ENT-03 | Singles play SHALL be prioritized over team/league structure initially; one-on-one matches have clear results and simpler flows. | P1 |

### 1.7 Viral Component: Organic Play → Install-to-Score

The viral mechanic is driven by **organic play** combined with an **install-to-score** gate. Matches originate outside the app; the app is required to execute (record, score) them.

**Flow:**

1. **One person has the app.** They find someone organically (IRL) to play pool with.
2. **To execute the game, the opponent must install the app** — then they score it together. One install → two players.
3. **Those two players each find a new opponent organically.** Each new opponent installs the app to score. Two players → four players.
4. **Cross-visibility:** Player A's new opponent becomes visible to Player B, and vice versa. The pool is shared; the network crosses.
5. **Exponential growth for each new user:** Every time a player brings one person into the app, the newcomer's pool increases exponentially. The fifth player already has four people in the network. This makes the app **sticky** — the value proposition for the new user is immediate.

**Key insight:** The install-to-score requirement is the conversion trigger. The organic match creates a natural, high-intent moment: "We just played; to log it, you need the app." Once in, the new user sees not just their inviter but the broader network (inviter's opponents, etc.), so the pool compounds. Each single on-board creates exponential growth *for that new player*, driving retention.

| ID | Requirement | Priority |
|----|-------------|----------|
| VIRAL-01 | The system SHALL support matches initiated organically (outside the app); scoring/capture SHALL require both players to have the app. | P1 |
| VIRAL-02 | When a player brings a new opponent into the app (install-to-score), the new player SHALL see the broader network — inviter's opponents and other players in the pool — not just the inviter. | P1 |
| VIRAL-03 | The design SHALL favor stickiness for new users: each new onboard SHALL expand the visible pool for all participants; early joiners SHALL see rapid network growth. | P1 |

---

## 2. Actors

| Actor | Description |
|-------|-------------|
| **User** | Identity (email/phone); visitor can establish session via OTP roundtrip (no password). Maintained in a separate schema. |
| **Player** | Game identity; belongs to a user. Participates in matches. Distinct from user. |
| **System** | Backend and automated processes (OTP, session, match state). |

### 2.1 User vs. Player; User Schema

**Users are not the same as players.** Users represent identity (email, phone); players represent game participation. Users are maintained in a **separate schema** that is useful across applications. Partitioning of user data for applications is an **architectural choice**, not a technical requirement — the system SHALL NOT impose application-specific partitioning of user data as a constraint.

| ID | Requirement | Priority |
|----|-------------|----------|
| IDM-01 | Users and players SHALL be modeled as distinct entities; a user MAY have zero or more player identities. | P1 |
| IDM-02 | Users SHALL be maintained in a separate schema from application-domain data (e.g., circuitleagues). | P1 |
| IDM-03 | The user schema SHALL be designed for reuse across applications; it SHALL NOT be application-specific. | P1 |
| IDM-04 | Partitioning of user data per application SHALL be an architectural choice, not a technical requirement. | P1 |

### 2.2 Participation-First User Philosophy

A core philosophy in CircuitLeagues and any application using this user schema: **a person is a user of the system before they formally engage with it.** Their identity is **retrofitted** into the user entity; they do not have to "create an account" to participate. Creating (or "augmenting") an account — adding email, phone, etc. — is useful and optional, but they exist as a user because they chose to participate in some way. They did not have to do any work to be an established user.

| ID | Requirement | Priority |
|----|-------------|----------|
| IDM-05 | A person SHALL exist as a user when they participate (e.g., as opponent, scorer, match participant); identity SHALL be retrofitted into the user entity. | P1 |
| IDM-06 | "Creating an account" or "signing up" SHALL NOT be required for participation; augmenting an account (email, phone, etc.) SHALL be optional. | P1 |

---

## 3. Identity and Session (No Traditional Authentication)

There is **no authentication** in the traditional sense — no passwords, no first factor. The system uses only the roundtrip with email or SMS: user provides identifier → receives OTP → enters OTP → session created. This is effectively the **second factor of 2FA without a first factor** (passwordless).

### 3.1 Identifier + OTP Roundtrip

| ID | Requirement | Priority |
|----|-------------|----------|
| AUTH-01 | The system SHALL allow a user to sign in using a phone number or email address. | P1 |
| AUTH-02 | The system SHALL send a one-time code (OTP) to the provided identifier. | P1 |
| AUTH-03 | The system SHALL accept the OTP within a configurable timeout (e.g., 10 minutes). | P1 |
| AUTH-04 | On successful verification, the system SHALL create a session and return a session token. | P1 |
| AUTH-05 | The system SHALL reject invalid or expired OTPs with a clear error. | P1 |
| AUTH-06 | At least one of phone or email SHALL be required for a user record. | P1 |

### 3.2 Session

| ID | Requirement | Priority |
|----|-------------|----------|
| AUTH-07 | Sessions SHALL be bearer-token based and passed in the `Authorization` header. | P1 |
| AUTH-08 | The system SHALL support session validation (e.g., `GET /session`). | P1 |
| AUTH-09 | The system SHALL support explicit logout, invalidating the session. | P1 |

---

## 4. Views and Navigation

### 4.1 View Inventory

After the OTP roundtrip (no login/password), the system SHALL present the following views:

| View | Purpose | Mode |
|------|---------|------|
| **Account** | User profile, settings, and billing (future). | — |
| **Match List** | All matches in which the user participates, regardless of state. | — |
| **Match View** | Single match display — static (historical/pending) or dynamic (live scoring). | — |
| **Next Match** | The user's assigned next match (who, when, where) — directive to follow, not a choice. | Marketplace |
| **Match Marketplace List** | Open field: potential opponents sorted by fit, paged; secondary to next-match flow. | Marketplace |
| **Match Marketplace Flash** | Open field: swipe-style discovery; always available for browsing. | Marketplace |
| **Active Session** | Live scoring interface during an in-progress match. | Active Session |
| **Data Submission** | Submit completed or historical match results. | Data Submission |

### 4.2 Mode-Based Navigation

| ID | Requirement | Priority |
|----|-------------|----------|
| NAV-01 | The system SHALL group views into operating modes: Marketplace, Active Session, Data Submission. | P1 |
| NAV-02 | The user SHALL be able to switch between modes via tab-like navigation. | P1 |

---

## 5. Account View

### 5.1 Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| ACCT-01 | The account view SHALL display the user's identifier (email or phone) used for login. | P1 |
| ACCT-02 | The account view SHALL allow the user to view and update profile fields (deferred: phone, email, display name). | P2 |
| ACCT-03 | The account view SHALL provide access to logout. | P1 |

### 5.2 Player Profile (Matchmaking)

The **player profile** is presented on first login (post-authentication) and feeds matchmaking. All fields are optional; partial data is acceptable. Insufficient data may limit scheduling or pairing.

#### 5.2.1 Post-Login Flow

| ID | Requirement | Priority |
|----|-------------|----------|
| PROFILE-01 | After authentication, the system SHALL present the player profile as the first screen when it has not yet been viewed or saved. | P1 |
| PROFILE-02 | The profile SHALL be the single onboarding step; ratings (APA, Fargo) SHALL be captured via league affiliations on the profile, NOT via a separate ratings wizard. | P1 |
| PROFILE-03 | The user SHALL be able to skip the profile on first visit; skipping SHALL mark the profile as seen and allow access to the main app. | P1 |

#### 5.2.2 League Affiliations (League-Aware Ratings)

| League | Structure | Notes |
|--------|-----------|-------|
| APA | member_id, apa8, apa9 | Different rating per format (8-ball SL 2–7, 9-ball SL 1–9) |
| Fargo | member_id, rating | Single rating covering 8b, 9b, 10b (0–800) |
| Custom | name, format, rating, scale_min, scale_max | One-off leagues with configurable range for percentile conversion |

When league ratings are provided, CLR is derived via percentile-based blend. See Section 8 and [CLR_SPEC.md](./CLR_SPEC.md).

| ID | Requirement | Priority |
|----|-------------|----------|
| PROFILE-04 | The profile SHALL support multiple league affiliations (APA, Fargo, Custom); each MAY include member ID and format-specific ratings. | P1 |
| PROFILE-05 | Custom leagues SHALL specify scale_min and scale_max for rating-to-percentile conversion. | P1 |

#### 5.2.3 Profile Fields

| Field | Purpose |
|-------|---------|
| Full name | APA/Fargo score sheets; display |
| Name aliases | When Fargo name differs from APA name |
| CLR | Read-only; derived from league affiliations |
| Date of birth | Safety |
| Gender | Matchup avatars; safety warnings for meetups |
| Zip code | Distance matching (proximity) |
| Distance willing to travel | Max distance in miles; mean distance between zip codes for match eligibility |
| Schedule slots | Weekday × time availability; whitelist (available) and blacklist (unavailable) |
| Preferred / avoid formats | Format whitelist and blacklist (8b, 9b, 10b, etc.) |
| Skill level range | ±n from own CLR; configurable band for opponent eligibility |
| Match frequency | Once a week, twice a week, once a month |

| ID | Requirement | Priority |
|----|-------------|----------|
| PROFILE-06 | The profile SHALL support zip code and distance willing to travel (miles) for proximity-based matchmaking. | P1 |
| PROFILE-07 | The profile SHALL support schedule availability via weekday × time slots (whitelist = available, blacklist = unavailable). | P1 |
| PROFILE-08 | Schedule slots SHALL use weekdays 0=Sunday through 6=Saturday; times as HH:MM. | P1 |
| PROFILE-09 | The profile SHALL support preferred and avoided game formats. | P1 |
| PROFILE-10 | The profile SHALL support a skill range (±n CLR) defining acceptable opponent band. | P1 |

---

## 6. Marketplace

### 6.1 Rivalry Lifecycle

A **rivalry** is a matchup template between two teams. No rivalry record exists until either player acts.

| ID | Requirement | Priority |
|----|-------------|----------|
| MKT-01 | On first swipe (accept or reject) of a potential matchup, the system SHALL create a rivalry. | P1 |
| MKT-02 | If the user **rejects** (swipe left), the rivalry SHALL be created in state `terminated`. | P1 |
| MKT-03 | If the user **accepts** (swipe right), the rivalry SHALL be created in state `pending`. | P1 |
| MKT-04 | When both parties have accepted, the rivalry SHALL transition to state `active`. | P1 |
| MKT-05 | Only rivalries in state `active` SHALL be eligible for scheduling a match. | P1 |
| MKT-06 | A rivalry SHALL be able to transition from `active` to `terminated` (e.g., either party terminates). | P1 |
| MKT-07 | Rejections SHALL be directional (A rejects B) but stored as `terminated` without direction — both parties see the rivalry as incompatible. | P1 |

### 6.2 Match Marketplace List (Open Field)

*Secondary to the next-match flow. Available when the user chooses to browse.*

| ID | Requirement | Priority |
|----|-------------|----------|
| MKT-08 | The list SHALL display potential opponents (teams) sorted by best match to worst match. | P1 |
| MKT-09 | The sort order SHALL be driven by fit rating (e.g., rating similarity, compatibility). | P1 |
| MKT-10 | The list SHALL be paged to support large candidate sets. | P1 |
| MKT-11 | The list SHALL exclude teams with whom the user has a `terminated` rivalry. | P1 |

### 6.3 Match Marketplace Flash (Open Field)

*Secondary to the next-match flow. Always available for exploration.*

| ID | Requirement | Priority |
|----|-------------|----------|
| MKT-12 | The flash view SHALL present one potential matchup at a time, Tinder-style. | P1 |
| MKT-13 | The user SHALL be able to swipe left (reject) or right (accept). | P1 |
| MKT-14 | Reject SHALL create or update rivalry to `terminated`. | P1 |
| MKT-15 | Accept SHALL create or update rivalry to `pending` or `active` per MKT-02–MKT-04. | P1 |

### 6.4 Program with Rails: Next Match, Not Matchup Options

CircuitLeagues creates the **illusion of total free will** by shifting the burden of choice from the user to the system. Rather than presenting matchup options and transferring that decision onto the user, the app presents options as the user's **next match** — as if the app has lined up a sequence of matches that fit a formal roster and the user is simply told when to play and who to play.

The user can refuse the match, but in most cases a user just wants to be told who they're playing, when, and where. This presentation is made to **both players**. Eligible opponents are those within a configurable **rating distance** (above and below). The experience should feel like being in a **program with rails** — guided, structured, moving the user through the network — rather than standing in an open field. The open field (browse, list, flash) remains always available for those who want to explore; but the primary flow is the program moving the user forward with instructions to follow.

| ID | Requirement | Priority |
|----|-------------|----------|
| MKT-16 | The system SHALL present the user's **next match** (opponent, when, where) as a directive to follow, not as a choice among options; the user SHALL be told who to play rather than asked to choose. | P1 |
| MKT-17 | The next-match presentation SHALL be shown to both players in the matchup; each sees the same match as their assigned next match. | P1 |
| MKT-18 | Eligible opponents for next-match assignment SHALL be those within a configurable rating distance (above and below the user's rating). | P1 |
| MKT-19 | The system SHALL NOT depend on players making their own lineup or matchup selections; it SHALL automatically organize the play roster across all players to advance the CircuitLeagues format. | P1 |
| MKT-20 | The sequence of matches SHALL appear as if the app has lined up a formal roster; the user SHALL experience a program with rails, not an open field. | P1 |
| MKT-21 | Players SHALL retain the ability to refuse an assigned match; refusal SHALL NOT block the program flow — the system adjusts and surfaces alternatives. | P1 |
| MKT-22 | The open field (marketplace list, flash, browse) SHALL remain available for users who wish to explore; it SHALL be secondary to the next-match program flow. | P1 |

*Players experience free will within a curated, directive flow: they are told what to do. The algorithm selects and orders; the user follows.*

### 6.5 Next Match View

| ID | Requirement | Priority |
|----|-------------|----------|
| MKT-23 | The next match view SHALL display the assigned opponent, date/time, and location (when available) as instructions to follow. | P1 |
| MKT-24 | The user SHALL be able to accept (confirm) or refuse the assigned next match from this view. | P1 |
| MKT-25 | On refusal, the system SHALL surface an alternative next match without requiring the user to browse the open field. | P1 |

### 6.6 Proposed Matches (Implementation Detail)

Proposed matches are system-generated pairings from the singles pool, shown as the "Next Match" (Tinder-style split-screen). Key implementation details:

| ID | Requirement | Priority |
|----|-------------|----------|
| MKT-26 | Proposed matches SHALL be created automatically when a user requests their schedule; the system SHALL pair with other singles teams (team of 1) from the pool. | P1 |
| MKT-27 | The next match view SHALL display CLR only (not APA or Fargo raw ratings) to reduce cognitive load; CLR is the unified skill metric. | P1 |
| MKT-28 | Each proposed match SHALL include a **match race** (racks to win) per player, computed as CEIL(2 + 0.08 × CLR); e.g. CLR 25 → race to 4, CLR 85 → race to 9. | P1 |
| MKT-29 | The system SHALL propose a **date and time** for the match by intersecting both players' schedule availability (whitelist overlap); the proposed datetime SHALL be the next available slot from the current date. | P1 |
| MKT-30 | When no schedule overlap exists, the proposed match MAY omit the datetime; the match SHALL still be displayed with opponent and ratings. | P1 |
| MKT-31 | Match states SHALL include `proposed` for system-suggested pairings not yet accepted; progression to `accepted`, `scheduled`, `completed` follows standard lifecycle. | P1 |

**Match race formula:** Individual matches can be longer than team league matches (similar to pro tournaments, e.g. race to 10). The formula `2 + 0.08 × CLR` yields longer races for higher-skilled players; result is ceiling-rounded. Bounds: minimum 2, maximum 15.

**Schedule intersection:** Both players' profile whitelists (weekday + time ranges) are intersected. The system scans up to 14 days from today, selecting the first overlapping slot. Weekday encoding: 0=Sunday … 6=Saturday.

---

## 7. Matches

### 7.1 Match Lifecycle

A **match** is an instance of a rivalry with frozen ratings at match time. For MVP2, matches may also be created as **proposed** (system-suggested pairings) before rivalry exists.

| ID | Requirement | Priority |
|----|-------------|----------|
| MAT-01 | A match SHALL only be created from a rivalry in state `active` (or as `proposed` when system auto-pairs from pool). | P1 |
| MAT-02 | When one player initiates, the match SHALL be created in state `pending`. | P1 |
| MAT-03 | Match states SHALL be: `proposed`, `pending`, `accepted`, `scheduled`, `canceled`, `completed`. | P1 |
| MAT-04 | The system SHALL support progression: `proposed`/`pending` → `accepted` → `scheduled` → `completed` (or `canceled` at appropriate points). | P1 |
| MAT-05 | At creation, the system SHALL freeze each player's rating(s) for the match (e.g., in `match_player_rating`). | P1 |
| MAT-06 | Matches SHALL track live scores as a bitset (integer): bit *i* = 1 if team A won game *i*+1, else 0. | P1 |
| MAT-06a | Matches SHALL support per-player race (race_a, race_b): racks to win for each side; computed from CLR at proposal or creation. | P1 |

### 7.2 Match List View

| ID | Requirement | Priority |
|----|-------------|----------|
| MAT-07 | The match list SHALL display all matches in which the user participates, across all states. | P1 |
| MAT-08 | The list SHALL show match metadata: opponents, state, score (when applicable). | P1 |

### 7.3 Match View

| ID | Requirement | Priority |
|----|-------------|----------|
| MAT-09 | The match view SHALL support three render modes: static historical, static pending, dynamic active. | P1 |
| MAT-10 | **Static historical:** Completed or canceled matches — read-only display of frozen ratings and final score. | P1 |
| MAT-11 | **Static pending:** Matches in `pending`, `accepted`, or `scheduled` — no live scoring. | P1 |
| MAT-12 | **Dynamic active:** Match in progress — live scoring interface, scores update in near real time. | P1 |

---

## 8. Ratings

CircuitLeagues maintains a **Circuit League Rating (CLR)**: a player rating specific to CircuitLeagues, distinct from imported format ratings (APA, Fargo, etc.).

### 8.1 Circuit League Rating (CLR)

| ID | Requirement | Priority |
|----|-------------|----------|
| RAT-01 | The system SHALL maintain a CircuitLeagues-specific player rating (CLR). | P1 |
| RAT-02 | CLR SHALL be computed as a blended derivation of (a) other format ratings (e.g., APA, Fargo) and (b) the player's CircuitLeagues match record. | P1 |
| RAT-03 | The contribution of other format ratings to CLR SHALL diminish as the player's CircuitLeagues match count increases. | P1 |
| RAT-04 | For players with zero CL match record (e.g., APA-only opponent), CLR SHALL be derived via direct mapping from their format rating; the blend of APA rating with CL record (zero) yields a direct APA→CLR mapping. | P1 |
| RAT-05 | This derived CLR SHALL be recorded for the player when they are identified via third-party identifier (e.g., APA member number) in the match record. | P1 |

*As more matches are played in CircuitLeagues, CLR becomes increasingly driven by actual CL performance and less by external ratings. For zero CL record, external rating maps directly to CLR.*

### 8.2 CLR Derivation (Implementation Detail)

Initial CLR is derived from league affiliations using percentile-based mapping. See [CLR_SPEC.md](./CLR_SPEC.md).

| ID | Requirement | Priority |
|----|-------------|----------|
| RAT-06 | APA 8-ball (SL 2–7) and 9-ball (SL 1–9) SHALL map to percentile bands; SL7/SL9 SHALL be clamped (high-but-not-100th percentile). | P1 |
| RAT-07 | Fargo (0–800) SHALL map to percentile with 800 at ~95th percentile. | P1 |
| RAT-08 | Custom league ratings SHALL map linearly within [scale_min, scale_max] to percentile, then to CLR. | P1 |
| RAT-09 | Multiple sources (APA8, APA9, Fargo, custom) SHALL be averaged at the percentile level; more sources yield more stable CLR. | P1 |
| RAT-10 | CLR SHALL be stored internally as integer 0–100000; displayed and used in matches as 0–100 (integer). | P1 |

---

## 9. Active Session

### 9.1 Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| ACT-01 | The active session view SHALL host sport-specific scoring plugins. | P1 |
| ACT-02 | Plugins SHALL implement a common interface for play and scoring. | P1 |
| ACT-03 | The system SHALL load the appropriate plugin based on the match's discipline/format. | P1 |
| ACT-04 | Scores entered during an active session SHALL persist to the match (e.g., bitset or plugin-defined structure). | P1 |
| ACT-05 | For billiards (MVP), the plugin SHALL support race-to-N scoring with per-game winner selection. | P1 |

---

## 10. Match Source and Treatment

Requirements derived from [USE_CASES.md](./USE_CASES.md). Some are deferred to later phases.

### 10.1 Superimposed and Standalone

| ID | Requirement | Priority |
|----|-------------|----------|
| SRC-01 | The system SHALL support matches that originate from other leagues (e.g., APA), friendly matches, or competitive matches elsewhere, and are submitted/resubmitted into CircuitLeagues. | P2 |
| SRC-02 | The system SHALL support matches played purely for CircuitLeagues with no other format. | P1 |
| SRC-03 | A single physical match SHALL be able to count toward CircuitLeagues and another league simultaneously. | P2 |

### 10.2 Asymmetric Participation

| ID | Requirement | Priority |
|----|-------------|----------|
| SRC-04 | When only one opponent has a CircuitLeagues account, the match SHALL still be accepted into the ledger when submitted by that opponent (or a third party). | P1 |
| SRC-05 | The non-member opponent SHALL be represented (e.g., external or anonymized); the result SHALL count for the member's standing and ratings. | P1 |

### 10.2.1 Third-Party Identity and Identity Bridge

When the opponent is not in the CircuitLeagues system, they SHALL still have a rating and a player identity. Third-party identities (APA member number + rating, Fargo Rate, etc.) SHALL be captured in CircuitLeagues. An APA player has a **derived CLR** that blends their APA rating with their CL record (zero) — resulting in a direct APA→CLR mapping for the match. This derived CLR is recorded for that player, identified via the APA identifier. If that opponent later becomes a CL player, identities SHALL be merged or bridged.

| ID | Requirement | Priority |
|----|-------------|----------|
| SRC-12 | Non-CL opponents SHALL have a player identity and rating captured when known (e.g., APA member number + rating, Fargo Rate); the system SHALL NOT require them to be anonymized when third-party identity is available. | P1 |
| SRC-13 | When a player who was previously represented by a third-party identity (APA, Fargo, etc.) joins CircuitLeagues, the system SHALL support merging or bridging those identities so prior matches are associated with the new CL identity. | P1 |
| SRC-14 | CircuitLeagues SHALL operate on partial, incomplete data and do the best it can; the system SHALL NOT reject or defer processing solely because opponent data is partial. | P1 |

### 10.3 Partial Data and Analysis

| ID | Requirement | Priority |
|----|-------------|----------|
| SRC-06 | The system SHALL accept meaningful data about a match even when partial (e.g., missing fields, sparse history). | P2 |
| SRC-07 | The system SHALL NOT reject submissions solely because data is incomplete, provided a meaningful minimum is met. | P2 |
| SRC-08 | Standings and outcomes SHALL be computed in an analysis phase from whatever data exists (sparse or dense). | P2 |

### 10.4 Matchmaking-First (No Discrimination)

| ID | Requirement | Priority |
|----|-------------|----------|
| SRC-09 | The system SHALL treat friendly/casual matches and league-format matches identically — same collection, same processing, same session contribution. | P1 |
| SRC-10 | A player using CircuitLeagues only for matchmaking SHALL accumulate history and league record as if they had opted into league play. | P1 |
| SRC-11 | When a matchmaking-only player later commits to league format, their prior matches SHALL already count; no separate flow or re-enrollment required. | P1 |

### 10.5 Opt-In Participation and Retroactivity

Matches and match records are the **source of truth (SSOT)**. Participation in leagues, teams, fantasy programs, sessions, and similar constructs is a **view** — a superficial interpretation of that data that can be reinterpreted as participation changes. Users SHALL elect to participate; participation can be retroactive. Any constraint that locks a player or team into a program (e.g., season commitment) is an **artificial guardrail** for operational reasons, not a technical limitation — the architecture supports flexibility.

| ID | Requirement | Priority |
|----|-------------|----------|
| PART-01 | Users SHALL opt in to participate in leagues, teams, fantasy programs, sessions, and similar constructs; participation SHALL NOT be automatic. | P1 |
| PART-02 | Electing to participate in a program SHALL be able to pull in the user's historical match data into that program's context. | P1 |
| PART-03 | Participation SHALL be retroactive: prior matches SHALL be retrospectively reinterpreted in the reference frame of the program the user joined. | P1 |
| PART-04 | The system SHALL be designed so players can "just play pool" with minimal cognitive burden; they need not understand or commit to programs upfront. | P1 |
| PART-05 | Matches and match records SHALL be the source of truth; program participation SHALL be modeled as a view or lens on that data, not as the canonical store. | P1 |
| PART-06 | Constraints that lock a player or team into a program (e.g., commitment for system viability) SHALL be understood as artificial guardrails, not technical limitations; the system architecture SHALL not preclude flexibility by design. | P1 |

*Program participation is a view; the ledger of matches is the source of record. Reinterpretation is always possible.*

---

## 11. Data Submission

### 11.1 Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| SUB-01 | The user SHALL be able to submit a **post-session** result: a match that was captured via active session but needs final confirmation. | P1 |
| SUB-02 | The user SHALL be able to submit **historical** results: matches played without active session capture (e.g., paper scores, manual entry). | P1 |
| SUB-03 | Submissions SHALL require both opponents to attest (dual attestation) where applicable. | P2 |
| SUB-04 | The system SHALL record the submitted result and update ratings per the applicable model. | P1 |
| SUB-05 | The app SHALL support capture of APA or other league scores via phone camera or screenshot in a single step; scores SHALL be extracted and pre-filled for confirmation. | P1 |
| SUB-06 | The app SHALL provide manual input options for score submission in addition to camera/screenshot capture. | P1 |

### 11.2 Score Profile Encoding and Decoupling

A **complete score profile** is captured as an **encoded string**. Score sheets contain limited information; encoding is straightforward. Image processing (camera/screenshot) converts the image to this encoded string; manual input generates the same string. The application accepts an encoded string as the match result and is decoupled from the complexity of capture (OCR, forms, camera).

| ID | Requirement | Priority |
|----|-------------|----------|
| SUB-07 | A complete score profile SHALL be represented as an encoded string; the application SHALL accept this string as the canonical match result. | P1 |
| SUB-08 | Image processing (camera, screenshot) SHALL produce the same encoded string that manual input would produce; both capture paths converge to a single format. | P1 |
| SUB-09 | The application SHALL be decoupled from capture complexity; it SHALL consume the encoded string without knowledge of how it was produced (OCR, manual, etc.). | P1 |
| SUB-10 | The system MAY generate two encoded strings per match — one with player A first, one with player B first — so each player has their own record with themselves in first position (player-centric view). | P2 |

---

## 12. Offline Operation and Local Datastore

The application SHALL run entirely offline and synchronize to the ledger when a connection is available. This is critical for live scoring, where a reliable connection is not a requirement for operation. The application SHALL maintain its own local datastore.

| ID | Requirement | Priority |
|----|-------------|----------|
| OFFLINE-01 | The application SHALL operate entirely offline; all core flows (match capture, live scoring, match list, marketplace) SHALL function without a network connection. | P1 |
| OFFLINE-02 | The application SHALL maintain a local datastore for match data, scores, session state, and user-relevant data. | P1 |
| OFFLINE-03 | Live scoring SHALL NOT require a reliable connection; scores SHALL persist locally and sync when connectivity is available. | P1 |
| OFFLINE-04 | The application SHALL synchronize local data to the shared ledger when a connection is available. | P1 |
| OFFLINE-05 | The architecture SHALL NOT preclude a future where there is no central datastore and all data is stored in the shared ledger across the device network. | P1 |

*Offline-first is non-negotiable for venues with poor connectivity. Ledger-only is a possible ultimate architecture.*

---

## 13. Data Model (Functional View)

The data model SHALL be centered on collecting accurate match data. Initial investment SHALL focus on match fidelity (players, scores, ratings, context) rather than how that data is interpreted. Interpretation — league standings, program-specific views, fantasy results — comes later in the **programs overlay**.

| ID | Requirement | Priority |
|----|-------------|----------|
| DM-01 | The core data model SHALL prioritize accurate capture of match data (participants, scores, frozen ratings, metadata) over interpretation logic. | P1 |
| DM-02 | Interpretation of match data (standings, program views, fantasy overlays) SHALL be deferred to the programs overlay; the core schema SHALL NOT bake in interpretation rules initially. | P1 |

### 13.1 Core Entities

| Entity | Description |
|--------|-------------|
| **User** | Identity (email/phone); maintained in separate schema; shared across applications. Distinct from player. |
| **Player** | Game identity; belongs to a user. One player per user per discipline/context. Participates in matches. |
| **Team** | Groups players. A "team of 1" represents a singles player. |
| **Profile** | Player matchmaking data: full name, league affiliations, zip, distance_willing_to_travel, schedule_slots, formats, skill_range_plus_minus, match_frequency. Optional; partial data acceptable. |
| **Rating** | Player rating by type (e.g., apa8b, apa9b, fargorate, clr). |
| **Rivalry** | Relationship between two teams; states: pending, active, terminated. |
| **Match** | Instance of a rivalry (or proposed pairing); frozen ratings; states: proposed, pending, accepted, scheduled, canceled, completed. Supports race_a, race_b. |
| **Match Player Rating** | Frozen rating snapshot per player per team per match. |

### 13.2 Rivalry State Machine

```
[No record] ──reject──► terminated
[No record] ──accept──► pending
pending ──other accepts──► active
active ──either terminates──► terminated
```

### 13.3 Match State Machine

```
proposed ──user accepts──► pending ──both accept──► accepted ──scheduled──► scheduled ──played──► completed
   │                           │                         │
   │                           │                         └──cancel──► canceled
   └──user refuses──► (alternative surfaced)
```

*For MVP2, matches may be created in `proposed` state by the system (auto-pairing from singles pool) before any rivalry exists.*

---

## 14. Non-Functional Considerations

### 14.1 Performance

| ID | Requirement | Priority |
|----|-------------|----------|
| NF-01 | Marketplace list responses SHALL support pagination to limit payload size. | P1 |
| NF-02 | Live scoring updates SHALL be low-latency (e.g., WebSocket or polling < 5s). | P2 |

### 14.2 Security

| ID | Requirement | Priority |
|----|-------------|----------|
| NF-03 | All mutations SHALL require authentication except login/OTP. | P1 |
| NF-04 | OTPs SHALL expire after a configurable period. | P1 |

### 14.3 Usability

| ID | Requirement | Priority |
|----|-------------|----------|
| NF-05 | The UI SHALL be responsive across desktop, tablet, and mobile form factors. | P1 |
| NF-06 | Marketplace flash SHALL be touch-friendly (swipe gestures). | P1 |

### 14.4 Gamification and Player-Centric UX

CircuitLeagues will gamify the experience so the signed-in player always feels like the protagonist and opponents feel like characters in *their* game — analogous to single-player campaigns (e.g., Virtual Pool) where you face opponents and progress toward a "boss," though CircuitLeagues will not replicate that pattern exactly.

| ID | Requirement | Priority |
|----|-------------|----------|
| NF-07 | The UX SHALL be gamified so the signed-in player consistently feels like the central player ("the protagonist") and opponents feel like supporting characters or NPCs in their pool experience. | P1 |
| NF-08 | The UX SHALL make the player feel like the center of the pool universe; other players SHALL be framed as serving or enriching the player's experience. | P1 |

*The philosophy is player-centric: the experience is organized around "you" as the hero; opponents are there to challenge and advance your journey.*

---

## 15. Glossary

| Term | Definition |
|------|-------------|
| **Rivalry** | Matchup template between two teams; represents mutual interest or rejection. |
| **Match** | Concrete instance of a rivalry with frozen ratings and a score. |
| **CLR (Circuit League Rating)** | CircuitLeagues-specific player rating; blended derivation of external format ratings and CL match record; external contribution diminishes with match count. |
| **Derived CLR** | For players with zero CL record, CLR is derived via direct mapping from format rating (APA, Fargo); recorded for the player identified via third-party identifier. |
| **Fit rating** | Compatibility score used to rank potential opponents (e.g., rating similarity). |
| **Next match** | The match assigned to the user by the system as their next play; presented as a directive (who, when, where) rather than as a choice among options. |
| **Program with rails** | The guided, directive experience: the system tells the user what to do; the user follows. Contrasts with an open field where the user chooses among options. |
| **Rating distance** | Configurable band (above and below a player's rating) defining eligible opponents for next-match assignment. |
| **Bitset score** | Integer encoding of game-by-game results; bit *i* = 1 iff team A won game *i*+1. |
| **Superimposed** | Match data originates from another league, format, or context; fed into CircuitLeagues. |
| **Asymmetric participation** | Only one opponent has a CircuitLeagues account; match still counts when submitted. |
| **League-emergent** | League participation emerges from matchmaking usage; no upfront commitment. |
| **Retroactive participation** | Opting into a program pulls in historical data; prior matches are reinterpreted in that program's reference frame. |
| **SSOT (source of truth)** | Matches and match records are the canonical ledger; program participation is a view on that data. |
| **Artificial guardrail** | A policy or operational constraint (e.g., season commitment) that locks participation; not a technical limitation — the architecture supports flexibility. |
| **Programs overlay** | Layer that interprets match data — league standings, program-specific views, fantasy results; sits above the canonical match ledger. |
| **Third-party identity** | Player identity from another system (e.g., APA member number, Fargo ID); captured with rating when opponent has no CL account. |
| **Identity bridge** | Merging or linking a third-party identity to a CL identity when that player joins CircuitLeagues; prior matches are associated with the new identity. |
| **Score profile / encoded string** | Canonical representation of a complete match score; produced by image processing or manual input; application consumes this format and is decoupled from capture. |
| **Player-centric encoding** | Optionally two strings per match (A-first, B-first) so each player's record shows themselves in first position. |
| **Ledger** | Immutable record of matches; shared across multiple nodes; tamper-proof. App syncs to ledger when online. |
| **Ledger-only architecture** | Possible future: no central datastore; all data in shared ledger across device network. |
| **Ergo** | Framework (runs on message queue, e.g., RabbitMQ) for ledger and distributed data model communication; event-based, small payloads, frequent updates. Implementation blackbox. |
| **Local datastore** | App-maintained local persistence for matches, scores, session state; enables offline operation. |
| **Offline-first** | App runs entirely offline; syncs to ledger when connection available; live scoring does not require network. |
| **User tokens** | Loyalty/reward units earned through participation; drives engagement. (Deferred.) |
| **User schema** | Separate schema for user identity; reused across applications; partitioning per app is choice, not requirement. |
| **Participation-first** | Person is a user when they participate; identity retrofitted; no "create account" required; augmenting account is optional. |
| **Retrofitted identity** | User identity added to the user entity when participation occurs; user exists before formal sign-up. |
| **Passwordless** | No traditional authentication; only identifier + OTP roundtrip (2FA second factor without first factor). |
| **Proposed match** | System-generated pairing in state `proposed`; shown as Next Match; not yet accepted. Created by auto-pairing from singles pool. |
| **Match race** | Racks to win per player; computed as CEIL(2 + 0.08 × CLR). E.g. CLR 25 → race to 4, CLR 85 → race to 9. |
| **Schedule slots** | Profile availability: whitelist (available times) and blacklist (unavailable). Weekday 0=Sun..6=Sat; times as HH:MM. |
| **Distance willing to travel** | Max miles a player will travel; used with zip code for proximity matchmaking (mean distance between zip codes). |
| **League affiliation** | Player's link to APA, Fargo, or custom league; includes member ID and format-specific ratings. |
| **Install-to-score** | Viral trigger: matches are played organically (IRL); to record/score the match, the opponent must install the app. Creates high-intent conversion moment. |
| **Organic play** | Matches initiated outside the app (bar, league night, casual); players find each other in person; app used for scoring and network. |

---

## 16. Appendix A: Implementation Insights from MVP and MVP2

This appendix captures implementation details and design decisions from MVP and MVP2 development. These inform future implementation and test planning.

### A.1 Onboarding and First-Login Flow

- **Single profile step:** After login, users see the profile page directly. There is no separate "ratings wizard" asking for APA/Fargo. Ratings are captured as part of league affiliations on the profile (add APA, add Fargo, add Custom).
- **Profile seen flag:** `profile_seen` tracks whether the user has viewed/saved the profile; when true, the main app (Next Match, Schedule, Profile) is shown. User may skip profile on first visit.
- **Onboarding complete:** Marked when profile is saved or skipped; enables progression to main app.

### A.2 Profile Structure

- **League affiliations:** Array of `{ league, member_id?, apa8?, apa9?, rating?, scale_min?, scale_max?, ... }`. APA has apa8/apa9; Fargo has rating; Custom has name, format, rating, scale_min, scale_max.
- **Schedule slots:** `{ whitelist: [{ weekdays: [0..6], start: "HH:MM", end: "HH:MM" }], blacklist: [...] }`. Whitelist = explicitly available; blacklist = explicitly unavailable.
- **Distance willing to travel:** Integer miles. Used for proximity matching (mean distance between zip codes; implementation of zip-distance logic is pending full testing).

### A.3 Next Match (TinderView)

- **Display:** Split-screen VS layout. Left = self (You), right = opponent. Avatar images selected by gender.
- **Stats shown:** CLR only (no APA, Fargo). Match race ("Race to X") per player.
- **Proposed datetime:** Shown in center when schedule overlap exists. Formatted as "Weekday, Mon DD · H:MM AM/PM".
- **Pairing:** From singles pool (team of 1). Excludes self and External Opponent. Creates proposed matches on first schedule request; pairs immediately when 2+ players exist.

### A.4 Match Race Formula

- `race_to = ceil(2 + 0.08 * CLR)`
- Bounds: min 2, max 15.
- Example: CLR 25 → 4; CLR 85 → 9.

### A.5 Schedule Intersection

- Intersect both players' whitelists. For each shared weekday, find overlapping time ranges (max(start_a, start_b) to min(end_a, end_b)).
- Scan up to 14 days from today. For each date, check if weekday matches an overlap; pick first slot with start time >= now.
- Return ISO 8601 datetime or null if no overlap.

### A.6 CLR Implementation

- **Internal:** 0–100000 (integer).
- **Display:** 0–100 (integer division by 1000).
- **Blend:** Percentile-based. APA maps to percentile bands (SL7/SL9 clamped); Fargo 0–800 maps to percentile; custom maps [scale_min, scale_max] linearly. Average percentiles, convert to CLR.
- **Storage:** `player_rating` table: rating_type (apa8b, apa9b, fargorate, clr), value.

### A.7 Match States and Proposed

- `proposed`: System-suggested pairing; shown as Next Match.
- Progression: proposed → pending (on accept) → accepted → scheduled → completed.
- Proposed matches may be created without a rivalry (direct pairing from pool).

### A.8 MVP Stats and Read (Deferred in MVP2)

MVP defines bitset-derived stats: closing rate, comeback rate, collapse rate, consistency, vs. expectation, trend. Qualitative "Read" labels and "Areas to work on" are MVP concepts. MVP2 focuses on matchmaking; stats/Read build when matches are captured post-play.

---

## 17. Appendix B: Priority Legend

| Priority | Meaning |
|----------|---------|
| P1 | Must have for Phase 1 / billiards proof |
| P2 | Should have; can defer |
| P3 | Nice to have; future phase |

---

*Document ends.*
