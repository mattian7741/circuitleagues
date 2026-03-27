# CircuitLeagues — Sample Scenarios

**Version:** 0.2  
**Status:** Draft  
**Related:** [FUNCTIONAL_SPECIFICATION.md](./FUNCTIONAL_SPECIFICATION.md), [PRODUCT_OVERVIEW.md](./PRODUCT_OVERVIEW.md)

---

## Introduction

This document provides an exhaustive set of **sample scenarios** that exercise functional requirements and edge cases. Each scenario is a concrete walkthrough with preconditions, steps, and expected outcomes. Requirements are formalized in [FUNCTIONAL_SPECIFICATION.md](./FUNCTIONAL_SPECIFICATION.md).

---

## 1. Identity and Session Scenarios (No Traditional Authentication)

*No passwords or first factor; only identifier + OTP roundtrip (2FA second factor without first factor).*

### S1.1: Successful Session (Email)

| Field | Value |
|-------|-------|
| **Actor** | User |
| **Precondition** | User has valid email; no active session |
| **Steps** | 1. Enter email. 2. Request OTP. 3. Receive OTP (e.g., in terminal for dev). 4. Enter OTP. 5. Submit |
| **Expected** | Session created; user sees app home |
| **Requirements** | AUTH-01, AUTH-02, AUTH-04 |

### S1.2: Successful Session (Phone)

| Field | Value |
|-------|-------|
| **Actor** | User |
| **Precondition** | User has valid phone; no active session |
| **Steps** | 1. Enter phone. 2. Request OTP. 3. Enter OTP. 4. Submit |
| **Expected** | Session created; user sees app home |
| **Requirements** | AUTH-01, AUTH-02, AUTH-04 |

### S1.3: Invalid Identifier (Empty)

| Field | Value |
|-------|-------|
| **Actor** | User |
| **Steps** | 1. Leave identifier empty or whitespace. 2. Request OTP |
| **Expected** | Error: "Identifier is required" |
| **Requirements** | AUTH-05 |

### S1.4: Invalid Identifier (Malformed)

| Field | Value |
|-------|-------|
| **Actor** | User |
| **Steps** | 1. Enter "notanemail". 2. Request OTP |
| **Expected** | Error: "Please enter a valid phone number or email" |
| **Requirements** | AUTH-05 |

### S1.5: Expired OTP

| Field | Value |
|-------|-------|
| **Actor** | User |
| **Precondition** | OTP was sent > 10 minutes ago |
| **Steps** | 1. Enter correct OTP for that identifier |
| **Expected** | Error: "Invalid or expired code" |
| **Requirements** | AUTH-03, AUTH-05 |

### S1.6: Wrong OTP

| Field | Value |
|-------|-------|
| **Actor** | User |
| **Precondition** | Valid OTP was sent |
| **Steps** | 1. Enter incorrect OTP (e.g., 000000) |
| **Expected** | Error: "Invalid or expired code" |
| **Requirements** | AUTH-05 |

### S1.7: Logout

| Field | Value |
|-------|-------|
| **Actor** | Player |
| **Precondition** | User has active session |
| **Steps** | 1. Navigate to account. 2. Logout |
| **Expected** | Session invalidated; user sees login screen |
| **Requirements** | AUTH-09 |

### S1.8: Session Validation (Valid)

| Field | Value |
|-------|-------|
| **Actor** | Player |
| **Precondition** | Valid session token |
| **Steps** | 1. Call GET /session with Bearer token |
| **Expected** | 200; identifier returned |
| **Requirements** | AUTH-08 |

### S1.9: Session Validation (Invalid)

| Field | Value |
|-------|-------|
| **Actor** | User |
| **Steps** | 1. Call GET /session with invalid or expired token |
| **Expected** | 401; "Invalid or expired session" |
| **Requirements** | AUTH-08 |

---

## 2. Rivalry Lifecycle Scenarios

### S2.1: First Swipe — Reject (A Rejects B)

| Field | Value |
|-------|-------|
| **Actor** | Player A (Team A) |
| **Precondition** | No rivalry exists between Team A and Team B |
| **Steps** | 1. A sees B in marketplace flash. 2. A swipes left (reject) |
| **Expected** | Rivalry created with state `terminated`; B will not see A in their list (or rivalry is incompatible for both) |
| **Requirements** | MKT-01, MKT-02, MKT-07 |

### S2.2: First Swipe — Accept (A Accepts B)

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | No rivalry exists |
| **Steps** | 1. A sees B in marketplace flash. 2. A swipes right (accept) |
| **Expected** | Rivalry created with state `pending` |
| **Requirements** | MKT-01, MKT-03 |

### S2.3: Mutual Accept — Rivalry Becomes Active

| Field | Value |
|-------|-------|
| **Actor** | Player A, Player B |
| **Precondition** | Rivalry exists in `pending` (A accepted B) |
| **Steps** | 1. B sees A in marketplace. 2. B swipes right (accept) |
| **Expected** | Rivalry transitions to `active`; match can now be created |
| **Requirements** | MKT-04, MKT-05 |

### S2.4: B Rejects After A Accepted

| Field | Value |
|-------|-------|
| **Actor** | Player B |
| **Precondition** | Rivalry in `pending` (A accepted) |
| **Steps** | 1. B sees A. 2. B swipes left (reject) |
| **Expected** | Rivalry transitions to `terminated` (or created as terminated). A and B will not match |
| **Requirements** | MKT-02, MKT-07 |

### S2.5: Terminate From Active

| Field | Value |
|-------|-------|
| **Actor** | Player A or B |
| **Precondition** | Rivalry in `active` |
| **Steps** | 1. A (or B) opts to terminate the rivalry |
| **Expected** | Rivalry transitions to `terminated`; no new matches can be created from it |
| **Requirements** | MKT-06 |

### S2.6: Duplicate Rivalry (Same Pair, Same Order)

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | Rivalry (A, B) already exists |
| **Steps** | 1. A again sees B in marketplace (e.g., via list view). 2. A attempts accept or reject |
| **Expected** | System handles idempotently; no duplicate rivalry; state updated if different action |
| **Edge case** | Unique constraint on (team_a, team_b) pair |

### S2.7: Same Pair, Reversed (B, A)

| Field | Value |
|-------|-------|
| **Actor** | Player B |
| **Precondition** | Rivalry (A, B) exists — A is team_a, B is team_b |
| **Steps** | 1. B sees A. 2. B swipes |
| **Expected** | Same rivalry updated (order-independent); no second rivalry created |
| **Edge case** | Unique index on LEAST/GREATEST of team IDs |

---

## 3. Marketplace List and Flash Scenarios

### S3.1: Marketplace List — Paginated, Sorted by Fit

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | A has many potential opponents |
| **Steps** | 1. Open marketplace list. 2. View first page. 3. Request next page |
| **Expected** | Opponents sorted best-to-worst by fit rating; paged results |
| **Requirements** | MKT-08, MKT-09, MKT-10 |

### S3.2: Terminated Rivalries Excluded From List

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | A has terminated rivalry with Team B |
| **Steps** | 1. Open marketplace list |
| **Expected** | Team B does not appear |
| **Requirements** | MKT-11 |

### S3.3: Flash — Swipe Left

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Steps** | 1. See Team B in flash. 2. Swipe left |
| **Expected** | Next opponent shown; rivalry with B is `terminated` |
| **Requirements** | MKT-12, MKT-13, MKT-14 |

### S3.4: Flash — Swipe Right

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Steps** | 1. See Team B in flash. 2. Swipe right |
| **Expected** | Next opponent shown; rivalry with B is `pending` or `active` |
| **Requirements** | MKT-12, MKT-13, MKT-15 |

### S3.5: Flash — Empty Pool

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | No more potential opponents (all seen, rejected, or accepted) |
| **Steps** | 1. Open marketplace flash |
| **Expected** | Empty state; message like "No more opponents" or prompt to check list |
| **Edge case** | End-of-pool handling |

---

## 4. Match Lifecycle Scenarios

### S4.1: Create Match From Active Rivalry

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | Rivalry (A, B) in state `active` |
| **Steps** | 1. A initiates match creation. 2. System freezes A's and B's ratings. 3. Match created |
| **Expected** | Match in state `pending`; `match_player_rating` has frozen ratings |
| **Requirements** | MAT-01, MAT-02, MAT-05 |

### S4.2: Create Match — Rivalry Not Active (Rejected)

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | Rivalry (A, B) in `pending` or `terminated` |
| **Steps** | 1. A attempts to create match with B |
| **Expected** | Error; match creation blocked |
| **Requirements** | MAT-01 |

### S4.3: Match Progression — Pending → Accepted → Scheduled → Completed

| Field | Value |
|-------|-------|
| **Actor** | Player A, Player B |
| **Precondition** | Match in `pending` |
| **Steps** | 1. B accepts match. 2. Both agree on time/place (scheduled). 3. Match played. 4. Result submitted |
| **Expected** | State: `pending` → `accepted` → `scheduled` → `completed` |
| **Requirements** | MAT-04 |

### S4.4: Match Canceled From Scheduled

| Field | Value |
|-------|-------|
| **Actor** | Player A or B |
| **Precondition** | Match in `scheduled` |
| **Steps** | 1. A or B cancels match |
| **Expected** | Match transitions to `canceled` |
| **Requirements** | MAT-04 |

### S4.5: Live Scoring During Match

| Field | Value |
|-------|-------|
| **Actor** | Player A, Player B |
| **Precondition** | Match in progress (scheduled or active session) |
| **Steps** | 1. A wins game 1. 2. B wins game 2. 3. A wins game 3. Score recorded as bitset |
| **Expected** | Bitset = 0b101 = 5; popcount = 2 (A), total games = 3, B = 1 |
| **Requirements** | MAT-06, ACT-04 |

### S4.6: Match View — Static Historical

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | Match completed or canceled |
| **Steps** | 1. Open match view for completed match |
| **Expected** | Read-only display; frozen ratings, final score; no edit controls |
| **Requirements** | MAT-09, MAT-10 |

### S4.7: Match View — Static Pending

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | Match in `pending`, `accepted`, or `scheduled` |
| **Steps** | 1. Open match view |
| **Expected** | Metadata shown; no live scoring; status displayed |
| **Requirements** | MAT-09, MAT-11 |

### S4.8: Match View — Dynamic Active

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | Match in progress; live scoring enabled |
| **Steps** | 1. Open match view. 2. Score updates (e.g., B wins a game) |
| **Expected** | Score updates in near real time; live interface |
| **Requirements** | MAT-09, MAT-12, NF-02 |

---

## 5. Match List Scenarios

### S5.1: Match List — All States

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | A has matches in various states |
| **Steps** | 1. Open match list |
| **Expected** | All matches shown (pending, accepted, scheduled, completed, canceled) |
| **Requirements** | MAT-07 |

### S5.2: Match List — Empty

| Field | Value |
|-------|-------|
| **Actor** | New player |
| **Precondition** | Player has no matches |
| **Steps** | 1. Open match list |
| **Expected** | Empty state; "No matches yet" or similar |
| **Edge case** | New user experience |

---

## 6. Data Submission Scenarios

### S6.1: Post-Session Submission

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | Match was captured via active session; needs final confirmation |
| **Steps** | 1. Open data submission. 2. Select match from active session. 3. Confirm result |
| **Expected** | Result recorded; ratings updated |
| **Requirements** | SUB-01, SUB-04 |

### S6.2: Historical Submission (Paper Scores)

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | Match was played without active session; A has paper score or memory |
| **Steps** | 1. Open data submission. 2. Enter opponent, score, date. 3. Submit |
| **Expected** | Match created/resubmitted; ratings updated |
| **Requirements** | SUB-02, SUB-04 |

### S6.3: Historical — Opponent Not in System

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | Opponent (B) has no CircuitLeagues account |
| **Steps** | 1. A submits historical result: A def. B 5–3. 2. B entered as external/anonymized |
| **Expected** | Match accepted; A's record updated; B represented as non-member opponent |
| **Requirements** | SRC-04, SRC-05 |

### S6.4: Opponent Has Third-Party Identity (APA, Fargo) — Derived CLR and Identity Bridge

| Field | Value |
|-------|-------|
| **Actor** | Player A (CL), Player B (APA, no CL account) |
| **Precondition** | A plays B in APA match; B has APA member number and rating |
| **Steps** | 1. A submits result; enters B's APA member # and rating. 2. B captured as APA identity. 3. Derived CLR computed for B (APA rating + zero CL record → direct APA→CLR mapping). 4. Derived CLR recorded for B (APA identifier) in match. 5. Later, B joins CL; identities merged |
| **Expected** | APA opponent gets derived CLR (direct mapping); recorded for match. When B joins CL, identity bridge links prior matches to B's CL record |
| **Requirements** | SRC-04, SRC-05, SRC-12, SRC-13, SRC-14, RAT-04, RAT-05 |
| **Note** | Derived CLR for zero-CL-record players; identity bridge when opponent joins later |

### S6.5: Capture Score via Camera or Screenshot

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | A has APA or other league paper score sheet or digital screenshot |
| **Steps** | 1. Open data submission. 2. Use phone camera to photograph score sheet, or load screenshot from gallery. 3. App extracts score data in single step. 4. A confirms pre-filled fields. 5. Submit |
| **Expected** | Score captured in single step; manual input remains available as fallback |
| **Requirements** | SUB-02, SUB-05, SUB-06 |
| **Note** | Reduces friction for historical submission; manual entry always available |

---

## 7. Asymmetric Participation Scenarios

### S7.1: Only A Has Account — A Submits

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | A and B played; only A has CircuitLeagues account |
| **Steps** | 1. A submits match result |
| **Expected** | Match accepted; A's standing/ratings updated; B as external opponent |
| **Requirements** | SRC-04, SRC-05 |

### S7.2: Only A Has Account — Third Party Submits

| Field | Value |
|-------|-------|
| **Actor** | Venue / League operator |
| **Precondition** | A and B played; only A has account; venue has result |
| **Steps** | 1. Third party submits result on behalf of A |
| **Expected** | Match accepted; same as S7.1 (future: attestation rules) |
| **Requirements** | SRC-04 |

---

## 8. Matchmaking-Only / League-Emergent Scenarios

### S8.1: Matchmaking-Only — Accumulates History

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | A signed up only to find matches; no league intention |
| **Steps** | 1. A uses marketplace to find opponents. 2. Plays friendly matches. 3. Submits results. 4. Repeats over weeks |
| **Expected** | A accumulates history, ratings, league record identically to league player |
| **Requirements** | SRC-09, SRC-10 |

### S8.2: Matchmaking-Only — Reattach to League

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | A has history from S8.1; now wants to "join league" |
| **Steps** | 1. A opts into league format / commits |
| **Expected** | No re-enrollment; prior matches already count; seamless |
| **Requirements** | SRC-11 |

### S8.3: Friendly vs League — Same Mechanics

| Field | Value |
|-------|-------|
| **Actor** | Player A, Player B |
| **Precondition** | A and B play a casual friendly |
| **Steps** | 1. A submits result. 2. System processes |
| **Expected** | Same path as league match: session contribution, rating updates, standings |
| **Requirements** | SRC-09 |

---

## 9. Superimposed Match Scenarios

### S9.1: APA Match Feeds CircuitLeagues

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | A plays B in APA league match |
| **Steps** | 1. APA match completed. 2. A (or B) resubmits result into CircuitLeagues |
| **Expected** | Match counts in CircuitLeagues; contributes to sessions; same as standalone match |
| **Requirements** | SRC-01 (P2) |

### S9.2: Same Match — APA and CircuitLeagues

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | A in APA and CircuitLeagues; plays APA match |
| **Steps** | 1. APA match played. 2. Result submitted to both APA and CircuitLeagues |
| **Expected** | One physical match; counts in both; no double-counting of identity |
| **Requirements** | SRC-03 (P2) |

---

## 10. Partial Data Scenarios

### S10.1: Sparse History — Few Matches

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | A has only 2 matches in system |
| **Steps** | 1. A views standings or ratings |
| **Expected** | System shows best-effort rendering; no rejection; graceful degradation |
| **Requirements** | SRC-06, SRC-08 (P2) |

### S10.2: Incomplete Submission — Missing Optional Fields

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | A submits historical match |
| **Steps** | 1. A enters opponent, score; leaves venue/date empty. 2. Submit |
| **Expected** | Accepted if meaningful minimum met; optional fields nullable |
| **Requirements** | SRC-06, SRC-07 (P2) |

### S10.3: Incomplete Submission — Rejected (Below Minimum)

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Steps** | 1. A submits with no opponent, or no outcome. 2. Submit |
| **Expected** | Rejected; "meaningful minimum" not met |
| **Edge case** | Boundary of acceptable partiality |

---

## 11. Account View Scenarios

### S11.1: View Account Identifier

| Field | Value |
|-------|-------|
| **Actor** | Player |
| **Precondition** | Logged in |
| **Steps** | 1. Navigate to account view |
| **Expected** | Email or phone used for login displayed |
| **Requirements** | ACCT-01 |

### S11.2: Logout From Account

| Field | Value |
|-------|-------|
| **Actor** | Player |
| **Steps** | 1. Navigate to account. 2. Logout |
| **Expected** | Session ended; login screen |
| **Requirements** | ACCT-03 |

---

## 12. Active Session Scenarios

### S12.0: Live Scoring — Offline Operation

| Field | Value |
|-------|-------|
| **Actor** | Player A, Player B |
| **Precondition** | Match in progress; venue has poor or no network (e.g., basement) |
| **Steps** | 1. Start active session. 2. Play games; record scores. 3. No connection available |
| **Expected** | Live scoring works entirely offline; scores persist to local datastore; sync to ledger when connection available later |
| **Requirements** | OFFLINE-01, OFFLINE-02, OFFLINE-03 |
| **Note** | Critical for venues with unreliable connectivity |

### S12.1: Billiards — Race to 5, Live Scoring

| Field | Value |
|-------|-------|
| **Actor** | Player A, Player B |
| **Precondition** | Match created; active session started; billiards plugin loaded |
| **Steps** | 1. A wins game 1. 2. B wins game 2. 3. … 4. A wins 5th game (race to 5) |
| **Expected** | Score bitset updated each game; match completes when race reached |
| **Requirements** | ACT-01, ACT-04, ACT-05 |

### S12.2: Wrong Plugin / Discipline Mismatch

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | Match is billiards; somehow wrong plugin requested |
| **Steps** | 1. Open active session for match |
| **Expected** | Correct plugin loaded per match discipline/format |
| **Requirements** | ACT-03 |

---

## 13. Edge Cases and Stress Scenarios

### S13.1: Self-Match Attempt (A vs A)

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Precondition** | A has singleton team |
| **Steps** | 1. Attempt to create match where both sides are A's team |
| **Expected** | Rejected; constraint `team_a != team_b` |
| **Edge case** | DB / app validation |

### S13.2: Rapid Consecutive Swipes

| Field | Value |
|-------|-------|
| **Actor** | Player A |
| **Steps** | 1. Swipe right on B. 2. Immediately swipe left on B (race) |
| **Expected** | Idempotent or last-write-wins; final state consistent |
| **Edge case** | Concurrency |

### S13.3: Create Match — Both Initiate Simultaneously

| Field | Value |
|-------|-------|
| **Actor** | Player A, Player B |
| **Precondition** | Rivalry active |
| **Steps** | 1. A and B both click "Create Match" at same time |
| **Expected** | One match created; no duplicate |
| **Edge case** | Concurrency |

### S13.4: OTP Reuse (Replay Attack)

| Field | Value |
|-------|-------|
| **Actor** | Attacker |
| **Precondition** | Valid OTP was used once |
| **Steps** | 1. Replay same OTP for same identifier |
| **Expected** | OTP consumed on first use; replay rejected |
| **Edge case** | Security (NF-03, NF-04) |

---

## 14. Joining / Entry Intent Scenarios

### S14.1: User Joins Looking for a Match (Hookup)

| Field | Value |
|-------|-------|
| **Actor** | New user (Player A) |
| **Precondition** | User has no league commitment; just wants to find opponents |
| **Steps** | 1. Sign up (OTP). 2. Create or auto-assign singleton team. 3. Open marketplace flash. 4. Swipe to find matches. 5. Play casual matches; submit results |
| **Expected** | A finds opponents via marketplace; plays friendly matches; accumulates history and ratings. No upfront "join league" step; participation is matchmaking-only |
| **Requirements** | SRC-09, SRC-10, MKT-12, MKT-13 |
| **Note** | League-emergent; same mechanics as league match |

### S14.2: User Joins Looking for a League Team or to Join the League

| Field | Value |
|-------|-------|
| **Actor** | New user (Player A) |
| **Precondition** | A wants to play in league but has no team |
| **Steps** | 1. Sign up. 2. Create singleton team (or "free agent" profile). 3. Browse marketplace for teams seeking players. 4. Or: browse league/teams view (if available). 5. Express interest; get invited to join a team |
| **Expected** | A discovers teams with open slots; can signal availability; joins team when invited. After joining, A's team appears in marketplace as match opponent |
| **Requirements** | MKT-08, MKT-11; team discovery (P2) |
| **Note** | Complements S14.4 (team seeking player) |

### S14.3: User Joins, Brings His Own Team

| Field | Value |
|-------|-------|
| **Actor** | New user (Player A), teammates (B, C) |
| **Precondition** | A has a pre-formed squad (friends, existing group) |
| **Steps** | 1. A signs up. 2. A creates team, adds self as member. 3. A invites B, C (by email/link). 4. B, C sign up and accept. 5. Team is complete; appears in marketplace |
| **Expected** | Team created with multiple members; team surfaces in marketplace as potential opponent for other teams. A (and teammates) can use flash/list to find matches |
| **Requirements** | MKT-08, MKT-12; team creation, invitations (P2) |
| **Note** | Team-of-1 is degenerate case; multi-player team is full case |

### S14.4: Team Is Looking for a Player

| Field | Value |
|-------|-------|
| **Actor** | Team captain (Player A), open slot, free agent (Player B) |
| **Precondition** | Team has N-1 members; needs one more to be eligible |
| **Steps** | 1. Team marks itself "seeking player" (or appears in "teams seeking" list). 2. B browses marketplace / teams. 3. B expresses interest. 4. A reviews B; invites B. 5. B accepts; joins team |
| **Expected** | Team discovers players; player joins; team becomes complete and can participate in matches |
| **Requirements** | MKT-08; team discovery, invitations (P2) |
| **Note** | Flip of S14.2; supports both "player seeking team" and "team seeking player" |

### S14.5: Player Joins to Track Own Record Across Multiple Formats

| Field | Value |
|-------|-------|
| **Actor** | New user (Player A) |
| **Precondition** | A plays in multiple formats/contexts (e.g., APA 9-ball, APA 8-ball, casual pick-up) and wants a single record |
| **Steps** | 1. Sign up. 2. Create singleton team. 3. Use data submission to record matches from any format — active session, historical, or superimposed (APA). 4. View match list, standings, ratings across formats |
| **Expected** | A accumulates unified record; data collected is identical to league-emergent flow (match, score, opponent, rating). Intent differs: personal tracking, not matchmaking. Same ledger, different motivation |
| **Requirements** | SUB-01, SUB-02, SRC-01 (P2), SRC-06 |
| **Note** | Distinguishes intent from S14.1; system treats both identically |

### S14.6: New Inexperienced Player — Easy Induction, Natural League Flow

| Field | Value |
|-------|-------|
| **Actor** | New user (Player A) — likes pool, very inexperienced |
| **Precondition** | A is a beginner; no league or competitive experience |
| **Steps** | 1. Sign up (minimal friction). 2. Create or auto-assign singleton team. 3. Marketplace surfaces skill-appropriate opponents (fit rating, CLR blend with sparse history). 4. A finds matches quickly and easily. 5. Plays; submits results. 6. Accumulates history; naturally flows into league format without explicit "join league" step |
| **Expected** | Low barrier to entry; fit rating matches A with appropriate opponents. A is inducted into CircuitLeagues without feeling overwhelmed; discovers matches naturally; prior matches count when league participation emerges |
| **Requirements** | MKT-08, MKT-09, RAT-02, RAT-03, SRC-10, SRC-11 |
| **Note** | Onboarding and matchmaking designed for beginners; league-emergent by default |

### S14.7: Team Uses Structured League Format (Specific Night, Time, Venue)

| Field | Value |
|-------|-------|
| **Actor** | Team (e.g., captain or league organizer) |
| **Precondition** | Team prefers traditional league mechanics: fixed night, time, home/away structure |
| **Steps** | 1. Team opts into structured format. 2. Configures recurring schedule (e.g., Tuesday 7pm; home venue A, away venue B). 3. Matches are scheduled within that structure. 4. Results submitted; ratings and standings updated |
| **Expected** | CircuitLeagues provides specialized structure (scheduling, venue, recurring slots) to support this use case. Core matchmaking, rivalry, and record-keeping work identically; structured format is an optional layer. System does not depend on structure — flexible and structured flows coexist |
| **Requirements** | MAT-04; scheduling, venue, recurring format (P2) |
| **Note** | Supports current league mechanics; CircuitLeagues supports but does not require structure |

---

## 15. Fantasy and Distributed Team Scenarios

### S15.1: Distributed Remote Teams — Surrogate Matches Feed Fantasy League

| Field | Value |
|-------|-------|
| **Actor** | Player A (fantasy team F), Player B (non-CL), fantasy program |
| **Precondition** | Players in different locations; A belongs to fantasy team F; F competes against other distributed teams |
| **Steps** | 1. A joins fantasy team F (distributed roster). 2. A plays a real match vs B — B has no CircuitLeagues affiliation but has a rating in his format (e.g., APA). 3. Match is submitted under the fantasy program. 4. System combines A's and B's ratings and the score in a calculation. 5. Result is generated for the fantasy match for team F |
| **Expected** | Fantasy teams are distributed (players in different locations); they do not play together physically. Surrogate matches (real matches A plays elsewhere) furnish data. Ratings + scores → algorithm → fantasy match result. Team F's fantasy record updates; F competes vs other remote teams |
| **Requirements** | SRC-04, SRC-05; fantasy model, surrogate match calculation (P2/P3) |
| **Note** | Fantasy model; cross-discipline overlays deferred in Phase 1 |

---

## Glossary

| Term | Definition |
|------|-------------|
| **Rivalry** | Matchup template between two teams; states: pending, active, terminated. |
| **Fit rating** | Compatibility score for ranking potential opponents. |
| **Bitset score** | Integer: bit *i* = 1 iff team A won game *i*+1. |
| **Superimposed** | Match data from another league/format, fed into CircuitLeagues. |
| **Asymmetric participation** | Only one opponent has account; match still counts. |
| **League-emergent** | League participation emerges from matchmaking; no upfront commitment. |
| **Friendly hookup** | Casual match; same mechanics as league match. |
| **Fantasy team** | Virtual/distributed team; players in different locations; roster aggregated for league purposes. |
| **Surrogate match** | Real match a player plays (e.g., vs non-CL opponent); result feeds fantasy league via rating+score calculation. |
| **Third-party identity** | Opponent identity from another system (APA member #, Fargo); captured with rating when opponent has no CL account. |
| **Identity bridge** | When a player with third-party identity joins CL, identities are merged; prior matches associate with new CL identity. |
| **Offline-first** | App runs entirely offline; syncs to ledger when connected; live scoring does not require network. |
| **Local datastore** | App-maintained local persistence; enables offline operation; syncs to ledger when online. |
| **User** | Identity (email/phone); separate schema; shared across applications. Distinct from player. |
| **Player** | Game identity belonging to a user; participates in matches. |
| **Participation-first** | Person is a user when they participate; identity retrofitted; no "create account" required; augmenting optional. |

---

*Document ends.*
