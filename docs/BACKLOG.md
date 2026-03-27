# CircuitLeagues — Backlog

**Version:** 0.1  
**Status:** Draft  
**Related:** [FUNCTIONAL_SPECIFICATION.md](./FUNCTIONAL_SPECIFICATION.md), [USE_CASES.md](./USE_CASES.md)

---

## Purpose

This document isolates **iterations** in sequence, designed to advance the project along a logical trajectory. The most important functionality is satisfied early; less critical functionality is satisfied later. All iterations align with the overall long-term design captured in [FUNCTIONAL_SPECIFICATION.md](./FUNCTIONAL_SPECIFICATION.md).

---

## Principles

- **SSOT:** Matches and match records are the source of truth; programs are views.
- **Just play pool:** Players should be able to record matches with minimal friction before committing to leagues or discovery.
- **Backend absorbs complexity:** UX stays simple; sophistication lives in the engine.
- **Offline-first:** App runs entirely offline; syncs to ledger when connected. Live scoring does not require a reliable connection.
- **Local datastore:** App maintains its own local persistence; architecture may evolve toward ledger-only (no central DB).
- **User ≠ Player:** Users (identity) are distinct from players (game participation). Users live in a separate schema shared across applications; partitioning user data per app is a choice, not a technical requirement.
- **Participation-first:** A person is a user when they participate; identity is retrofitted. No "create account" required; augmenting account is optional.
- **Commercial model (directional):** Individual circuit = free and/or low subscription; league play = premium, priced under APA/Fargo league dues. Implementation deferred until payments iteration (see [FUNCTIONAL_SPECIFICATION.md](./FUNCTIONAL_SPECIFICATION.md) §1.3a).

---

## Iteration Summary

| Done | Iter | Focus | Key Deliverables |
|------|------|-------|------------------|
| [x] | 1 | Foundation | Auth, schema, player/team, shell, nav, **local datastore** |
| [ ] | 2 | Match Capture (Manual) | Historical submission, encoded string, match list/view; **offline** |
| [ ] | 3 | CLR & Third-Party Identity | Ratings, derived CLR, APA/Fargo capture |
| [ ] | 4 | Rivalry & Marketplace | Swipe, list, fit rating, algorithm-driven discovery |
| [ ] | 5 | Match from Rivalry | Create match from active rivalry, freeze ratings, lifecycle |
| [ ] | 6 | Active Session | Live scoring, billiards plugin; **offline operation critical** |
| [ ] | 7 | Capture Enrichment | Camera/screenshot → encoded string |
| [ ] | 8 | Sync to Ledger | Sync local data to shared ledger when online |
| [ ] | 9 | Programs & Polish | Standings overlay, gamification, identity bridge |
| [ ] | 10+ | Future | Ledger-only architecture?, loyalty, fantasy, venues |

---

## Iteration 1: Foundation

- [x] **Iteration complete**

**Goal:** Establish auth, core schema, local datastore, and app shell. User can sign in and see a basic home. Architecture supports offline-first from the start.

### Scope

- [x] **Identity/Session** (AUTH-01–AUTH-09): No auth; identifier + OTP roundtrip only (passwordless); session, logout
- [x] **Schema** (user, player, team): User in separate schema (IDM-01–IDM-04); player ↔ user; team-of-1 for singles
- [x] **Local Datastore** (OFFLINE-02): App maintains local persistence; structure for matches, session
- [x] **Account** (ACCT-01, ACCT-03): Show identifier, logout
- [x] **Nav** (NAV-01, NAV-02): Mode tabs: Marketplace, Active Session, Data Submission
- [x] **Shell**: Login → home with tabs; placeholder views

### Out of Scope (this iter)

- Match, rivalry, ratings, marketplace, data submission
- Ledger sync

### Success Criteria

- [x] User can sign in with OTP and see app home with tabs.
- [x] Session persists; logout works.
- [x] Player and team (singleton) created or assigned on first use.
- [x] Local datastore initialized; architecture does not preclude ledger-only future (OFFLINE-05).

---

## Iteration 2: Match Capture (Manual)

- [x] **Iteration complete**

**Goal:** Enable "just play pool" — record matches via manual submission. No rivalry required. Matches are the SSOT. **Offline operation:** submission and viewing work without network.

### Scope

- [x] **Schema** (match, match_player_rating): Extend; matches can exist without rivalry (historical/friendly)
- [x] **Data Submission** (SUB-02, SUB-04, SUB-06, SUB-07, SUB-09): Manual historical entry; encoded string; record result
- [x] **Match Source** (SRC-04, SRC-05, SRC-14): Asymmetric; non-member opponent; partial data OK
- [x] **Match List** (MAT-07, MAT-08): List all matches for user
- [x] **Match View** (MAT-09, MAT-10, MAT-11): Static historical, static pending
- [x] **Data Model** (DM-01): Match fidelity over interpretation
- [x] **Offline** (OFFLINE-01): App operates offline; match capture and list work without connection

### Out of Scope (this iter)

- Rivalry, marketplace, live scoring, camera/screenshot, ratings (simplified/placeholder OK)
- Programs overlay, standings
- Ledger sync

### Success Criteria

- [ ] User can submit a historical match (manual entry).
- [ ] Opponent can be external (no CL account); partial data accepted.
- [ ] Match list and match view show records.
- [ ] Encoded string is canonical format; app consumes it.
- [x] All of the above work offline; data persists in local datastore.

---

## Iteration 3: CLR & Third-Party Identity

- [ ] **Iteration complete**

**Goal:** Introduce CLR, derived CLR for non-CL opponents, and third-party identity capture (APA, Fargo).

### Scope

- [ ] **Ratings** (RAT-01–RAT-05): CLR blend; derived CLR for zero-CL-record; record in match
- [ ] **Third-Party Identity** (SRC-12, SRC-13): APA/Fargo capture; identity bridge (merge when they join)
- [ ] **Schema** (rating, external identity): Store format ratings; link match opponents to identity

### Out of Scope (this iter)

- Marketplace, rivalry, algorithm-driven discovery
- Full identity bridge UX (backend support only)

### Success Criteria

- [ ] CLR computed for CL players; derived CLR for APA/Fargo opponents.
- [ ] Match submission accepts APA member #, Fargo ID, etc.
- [ ] Rating updates applied on match completion.

---

## Iteration 4: Rivalry & Marketplace

- [ ] **Iteration complete**

**Goal:** Swipe-based discovery, rivalry lifecycle, fit-rated list. Algorithm-driven matchup presentation.

### Scope

- [ ] **Schema** (rivalry): team_a, team_b, state
- [ ] **Rivalry Lifecycle** (MKT-01–MKT-07): Create on swipe; pending/active/terminated
- [ ] **Marketplace List** (MKT-08–MKT-11): Sorted by fit; paged; exclude terminated
- [ ] **Marketplace Flash** (MKT-12–MKT-15): Tinder-style; swipe left/right
- [ ] **Algorithm** (MKT-16–MKT-18): Options curated for format advancement; "on rails"
- [ ] **Fit Rating**: Compatibility (e.g., rating similarity) for sort order

### Out of Scope (this iter)

- Match creation from rivalry (next iter)
- Live scoring
- Programs overlay

### Success Criteria

- [ ] User sees potential opponents in list and flash.
- [ ] Swipe accept/reject creates/updates rivalry.
- [ ] Mutual accept → active; only active eligible for match.
- [ ] Fit rating drives ordering; algorithm surfaces curated options.

---

## Iteration 5: Match from Rivalry

- [ ] **Iteration complete**

**Goal:** Create matches from active rivalries; freeze ratings; full match lifecycle and states.

### Scope

- [ ] **Match Creation** (MAT-01, MAT-02, MAT-05): From active rivalry only; freeze ratings
- [ ] **Match Lifecycle** (MAT-03, MAT-04): pending → accepted → scheduled → completed/canceled
- [ ] **Bitset Score** (MAT-06): Game-by-game result encoding
- [ ] **Match List/View** (MAT-07–MAT-12): Include static modes; prep for dynamic

### Out of Scope (this iter)

- Live scoring (active session)
- Post-session confirmation flow

### Success Criteria

- [ ] User can create match from active rivalry.
- [ ] Ratings frozen at creation; match progresses through states.
- [ ] Score tracked as bitset when completed.

---

## Iteration 6: Active Session

- [ ] **Iteration complete**

**Goal:** Live scoring during a match. Billiards plugin for race-to-N. **Critical: live scoring must work offline** — reliable connection is not a requirement (e.g., basement venues).

### Scope

- [ ] **Active Session** (ACT-01–ACT-05): Plugin host; billiards race-to-N; persist bitset
- [ ] **Match View** (MAT-12): Dynamic active mode; live score updates
- [ ] **Post-Session** (SUB-01): Confirm/capture from active session
- [ ] **Offline** (OFFLINE-01, OFFLINE-03): Live scoring works without network; scores persist locally
- [ ] **Latency** (NF-02 P2): Low-latency updates

### Out of Scope (this iter)

- Camera/screenshot capture
- Cross-discipline plugins
- Ledger sync (scores queue locally; sync in Iter 8)

### Success Criteria

- [ ] User starts active session for scheduled match.
- [ ] Billiards plugin supports race-to-N; per-game winner selection.
- [ ] Score persists to match in local datastore; updates in near real time.
- [ ] **Live scoring works fully offline**; no connection required.
- [ ] Post-session confirmation submits result (to local store).

---

## Iteration 7: Capture Enrichment

- [ ] **Iteration complete**

**Goal:** Camera/screenshot capture for APA and other league scores. Single-step extraction → encoded string.

### Scope

- [ ] **Camera/Screenshot** (SUB-05, SUB-08): Image → encoded string; same format as manual
- [ ] **Manual Fallback** (SUB-06): Always available
- [ ] **Decoupling** (SUB-07, SUB-09): App consumes string; agnostic to capture source
- [ ] **Player-Centric** (SUB-10 P2): A-first / B-first optional encoding

### Out of Scope (this iter)

- OCR accuracy tuning (MVP acceptable)
- Cross-format score sheet parsing beyond APA

### Success Criteria

- [ ] User can photograph or screenshot score sheet.
- [ ] App extracts score; produces encoded string.
- [ ] Pre-filled for confirmation; manual edit available.
- [ ] Same encoded string whether from image or manual.

---

## Iteration 8: Sync to Ledger

- [ ] **Iteration complete**

**Goal:** Synchronize local datastore to the shared ledger when a connection is available. Enables multi-device consistency and immutable record.

### Scope

- [ ] **Sync** (OFFLINE-04): Sync local data to ledger when online
- [ ] **Conflict resolution**: Define strategy for offline vs. ledger conflicts
- [ ] **Ledger format**: Match encoded string and metadata format for ledger entries

### Out of Scope (this iter)

- Ledger-only architecture (no central DB) — future possibility
- Full event-driven infrastructure

### Success Criteria

- [ ] When online, app syncs local matches/scores to shared ledger.
- [ ] Ledger receives immutable entries; local store reconciled.
- [ ] Architecture does not preclude future ledger-only model.

---

## Iteration 9: Programs & Polish

- [ ] **Iteration complete**

**Goal:** Programs overlay (standings, interpretation), gamification, identity bridge UX, opt-in participation.

### Scope

- [ ] **Programs Overlay** (SRC-06–SRC-08, PART-01–PART-06): Standings from match data; opt-in; retroactive
- [ ] **Gamification** (NF-07, NF-08): Player as protagonist; opponents as NPCs
- [ ] **Identity Bridge** (SRC-13): Merge third-party → CL when opponent joins
- [ ] **Dual Attestation** (SUB-03 P2): Where applicable
- [ ] **Usability** (NF-05, NF-06): Responsive; touch-friendly flash

### Out of Scope (this iter)

- Ledger, loyalty, fantasy (future)

### Success Criteria

- [ ] Standings computed from match ledger; program-specific views.
- [ ] UX feels player-centric; gamified framing.
- [ ] When APA opponent joins CL, identities merge; prior matches link.
- [ ] Retroactive participation supported.

---

## Iteration 10+: Future

**Goal:** Ledger, loyalty, fantasy, structured leagues, venues. Aligns with long-term vision.

### Directional Items (Deferred)

| Concept | Description |
|---------|-------------|
| Immutable ledger | Matches in tamper-proof, multi-node shared record (sync target from Iter 8) |
| **Ledger-only architecture** | Possible ultimate solution: no central datastore; all data in shared ledger across device network |
| **Ergo / message queue** | Ledger and distributed data model communicate via Ergo (on RabbitMQ or similar); event-based, small payloads, frequent updates. Ergo internals blackbox. |
| Loyalty / user tokens | Participation drives tokens; rewards engagement |
| Fantasy / superimposed | APA matches feed CL; surrogate match calculation |
| Structured format | Fixed night, time, home/away; venues, seasons |
| Coin play | Speculative; may factor into tokens |
| **Team strategy assistant** | Uses opponent team data to optimize matchups for best outcome. Suggests tactical plays (e.g., throw your SL7 vs their SL2; or SL4 vs SL4 with risk of promotion). Inherently viral: if it gives any team an advantage, all teams need it. Prior art: spreadsheet-based implementation. |

*Detailed scope to be defined when these phases are prioritized.*

---

## Alignment with Long-Term Design

- **SSOT:** Iterations 2–5 establish match as source of truth; Iter 9 adds programs as view.
- **Just play pool:** Iter 2 enables match capture without rivalry; Iter 4 adds discovery when ready.
- **Backend complexity, frontend simplicity:** TENET-01, TENET-02 inform all iterations.
- **Partial data:** SRC-14, SRC-06–08 supported from Iter 2 onward.
- **Opt-in participation:** PART-* addressed in Iter 9; schema and data model support it from Iter 2.
- **Offline-first:** Iter 1 local datastore; Iter 2 offline match capture; Iter 6 offline live scoring; Iter 8 sync to ledger.
- **Ledger-only future:** Architecture (OFFLINE-05) does not preclude no central DB; all data in device-network ledger.

---

*Document ends.*
