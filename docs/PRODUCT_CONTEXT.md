# Product Context

## Data Model & Infrastructure

The application uses a **distributed ledger–based data model** (a lightweight blockchain). This serves two purposes:

1. **Validation infrastructure** — The ledger is the source of truth for data validity; entries are validated according to the protocol before acceptance.
2. **Offline-first with sync** — The app operates offline; when connectivity is restored, the local ledger synchronizes with remote replicas.

**Communication model (ultimate):** The ledger and distributed data model will communicate using the **Ergo framework** on top of a message queue (e.g., RabbitMQ). Communication is event-based: small data payloads move frequently to update the distributed ledger. Ergo implementation details are blackbox for this project.

---

## Operating Modes

There are three main operating modes:

### 1. Marketplace (Matchmaking)

A **matchmaking service** that helps users find suitable opponents in their game or sport of choice.

- Best matches are driven by **fit rating**, **location**, and related criteria.
- Users browse and discover potential opponents.

### 2. Active Session (Live Capture)

Where users capture **scores and other details** during an in-progress engagement with another user.

- Implemented as a **plugin wrapper/host**: the active session mode is built around a plugin architecture.
- Each game/sport has a **dedicated plugin** that implements core interfaces for how sports and games are played and scored.
- Plugins must satisfy a common interface for play and scoring, while handling sport-specific logic.

### 3. Data Submission

Where users submit completed sessions, games, or matches.

- **Post-session submission**: Submit a completed session or game (e.g., one run through the active session).
- **Historical submission**: Submit games or matches that were **not** captured via the active session (e.g., paper scores, manual entry).

**Analogy**: Frequent flyer miles — you can link your number when booking so miles post automatically, or you can submit old paper boarding passes after the fact. The same applies here: real-time capture via the active session, or historical submission when that wasn’t used.

---

## Summary

| Mode | Purpose |
|------|---------|
| **Marketplace** | Matchmaking — find opponents by fit, location, etc. |
| **Active Session** | Live capture — scores and details via sport-specific plugins |
| **Data Submission** | Submit completed or historical matches/games to the ledger |
