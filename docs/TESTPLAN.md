# CircuitLeagues — Manual Test Plan

**Version:** 0.1  
**Related:** [BACKLOG.md](./BACKLOG.md), [FUNCTIONAL_SPECIFICATION.md](./FUNCTIONAL_SPECIFICATION.md)

---

## Purpose

This document lists manual test cases to verify that each iteration's success criteria are met. Run tests in order by iteration; mark checkboxes as you complete them.

---

## Iteration 1: Foundation

**Goal:** Auth, schema, local datastore, app shell. User can sign in and see a basic home.

### Identity & Session

- [ ] **AUTH-01** Request OTP: Enter phone or email; receive request-code call
- [ ] **AUTH-02** Verify OTP: Enter valid code; app signs in and shows home
- [ ] **AUTH-03** Invalid OTP: Enter wrong code; see error; can retry
- [ ] **AUTH-04** Session persists: Close tab/browser; reopen app; still signed in
- [ ] **AUTH-05** Logout: Click logout; session cleared; see login flow again

### App Shell & Navigation

- [ ] **NAV-01** Tabs visible: After login, see tabs: Marketplace, Active Session, Data Submission
- [ ] **NAV-02** Tab navigation: Click each tab; content area updates; no errors
- [ ] **SHELL-01** Home layout: Header, tabs, and content area render correctly

### Player & Team

- [ ] **SCHEMA-01** First-use: On first login, player and team (singleton) created or assigned
- [ ] **SCHEMA-02** Session shows identifier: Account/session area displays signed-in identifier

### Local Datastore

- [ ] **OFFLINE-02** Datastore init: App loads without error; no console errors about IndexedDB
- [ ] **OFFLINE-05** Architecture: Local structure supports future ledger-only (no blocking errors)

---

## Iteration 2: Match Capture (Manual)

**Goal:** Record matches via manual submission. No rivalry required. **Offline:** submission and viewing work without network.

### Data Submission (Online)

- [ ] **SUB-01** Submit historical match: Fill format, opponent, races, rack sequence; click Submit
- [ ] **SUB-02** Success message: See "Match recorded" with match ID after successful submit
- [ ] **SUB-03** Format options: Select apa9b, apa8b, fargorate; submission uses selected format
- [ ] **SUB-04** Race inputs: Change "My race" and "Opponent's race"; validation accepts 1–15
- [ ] **SUB-05** Rack sequence: Add wins (I won / Opponent won); undo last works; score updates
- [ ] **SUB-06** Race reached: Submit only enabled when one player reaches their race
- [ ] **SRC-04** External opponent: Select "External opponent"; submit succeeds; partial data accepted
- [ ] **SRC-05** Team opponent: Select a team from dropdown (excludes own team); submit succeeds
- [ ] **SUB-07** Encoded string: App consumes encoded format; no parse errors in console

### Match List (Online)

- [ ] **MAT-07** List loads: Navigate to Matches (or list view); see submitted matches
- [ ] **MAT-08** List content: Each match shows team names, state, score, rating type
- [ ] **MAT-09** Empty state: If no matches, see "No matches yet" or similar

### Match View (Online)

- [ ] **MAT-10** Open match: Click a match in list; match detail view opens
- [ ] **MAT-11** Match detail: Shows teams, state, score, format, race; Back returns to list
- [ ] **DM-01** Match fidelity: race_a and race_b displayed; score correctly rendered (including 0–N sweeps)

### Offline Operation

- [ ] **OFFLINE-01a** Capture offline: Turn off network (or use DevTools offline); submit match
- [ ] **OFFLINE-01b** Offline success: See "Saved locally. Will sync when online." message
- [ ] **OFFLINE-01c** List offline: While ofSmfline, open match list; see locally saved matches
- [ ] **OFFLINE-01d** View offline: Click a local match; detail view opens (simplified if no server data)
- [ ] **OFFLINE-01e** Sync on reconnect: Go back online; pending matches sync; list shows synced records
- [ ] **OFFLINE-01f** Persistence: Close app offline; reopen offline; local matches still visible

### Edge Cases

- [ ] **EDGE-01** Score 0–N: Submit a sweep (opponent wins all); score displays as 0–N correctly
- [ ] **EDGE-02** Teams cache: After fetching teams once, opponent dropdown still works when offline (if loaded)

---

## Iteration 3: CLR & Third-Party Identity

*Run when Iteration 3 is implemented.*

- [ ] **RAT-01** CLR computed for CL players
- [ ] **RAT-02** Derived CLR for APA/Fargo opponents (zero CL record)
- [ ] **SRC-12** Match submission accepts APA member #
- [ ] **SRC-13** Match submission accepts Fargo ID
- [ ] **RAT-03** Rating updates applied on match completion

---

## Iteration 4: Rivalry & Marketplace

*Run when Iteration 4 is implemented.*

- [ ] **MKT-01** User sees potential opponents in list
- [ ] **MKT-02** User sees potential opponents in flash (Tinder-style)
- [ ] **MKT-03** Swipe accept/reject creates/updates rivalry
- [ ] **MKT-04** Mutual accept → active rivalry
- [ ] **MKT-05** Only active rivalries eligible for match
- [ ] **MKT-06** Fit rating drives ordering
- [ ] **MKT-07** Algorithm surfaces curated options

---

## Iteration 5: Match from Rivalry

*Run when Iteration 5 is implemented.*

- [ ] **MAT-01** User can create match from active rivalry
- [ ] **MAT-02** Ratings frozen at creation
- [ ] **MAT-03** Match progresses through states (pending → accepted → scheduled → completed/canceled)
- [ ] **MAT-06** Score tracked as bitset when completed

---

## Iteration 6: Active Session

*Run when Iteration 6 is implemented.*

- [ ] **ACT-01** User starts active session for scheduled match
- [ ] **ACT-02** Billiards plugin supports race-to-N; per-game winner selection
- [ ] **ACT-03** Score persists to match in local datastore
- [ ] **ACT-04** Updates in near real time
- [ ] **OFFLINE-03** Live scoring works fully offline; no connection required
- [ ] **SUB-01** Post-session confirmation submits result to local store

---

## Iteration 7: Capture Enrichment

*Run when Iteration 7 is implemented.*

- [ ] **SUB-05** User can photograph score sheet
- [ ] **SUB-08** User can screenshot score sheet
- [ ] **SUB-09** App extracts score; produces encoded string
- [ ] **SUB-06** Pre-filled for confirmation; manual edit available
- [ ] **SUB-07** Same encoded string whether from image or manual

---

## Iteration 8: Sync to Ledger

*Run when Iteration 8 is implemented.*

- [ ] **OFFLINE-04a** When online, app syncs local matches to shared ledger
- [ ] **OFFLINE-04b** Ledger receives immutable entries
- [ ] **OFFLINE-04c** Local store reconciled after sync
- [ ] **OFFLINE-05** Architecture does not preclude future ledger-only model

---

## Iteration 9: Programs & Polish

*Run when Iteration 9 is implemented.*

- [ ] **SRC-06** Standings computed from match ledger
- [ ] **SRC-07** Program-specific views
- [ ] **NF-07** UX feels player-centric; gamified framing
- [ ] **SRC-13** When APA opponent joins CL, identities merge; prior matches link
- [ ] **PART-01** Retroactive participation supported

---

## Quick Smoke (Iterations 1–2)

*Minimal pass to validate core path.*

- [ ] Sign in with OTP
- [ ] Submit one historical match (external opponent)
- [ ] See match in list; open detail
- [ ] Turn offline; submit another match; see "Saved locally"
- [ ] See both matches in list while offline
- [ ] Go online; verify second match synced

---

*Document ends.*
