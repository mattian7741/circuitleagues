# CLR (Circuit Leagues Rating) — Specification

**Version:** 0.1  
**Status:** Design  

---

## 1. Overview

CLR is a 0–100 display scale (0–100000 internal) that acts as a **percentile analog** in the global domain. It is never explained as percentile to users, but the model uses percentile reasoning throughout.

---

## 2. Initial Derivation (from League Ratings)

When deriving CLR from APA, Fargo, or custom leagues, use **percentile mapping**:

### APA

- **APA 8-Ball:** SL 2–7. **SL7 is a clamp** — the top of the APA scale is not the top of the global scale.
- **APA 9-Ball:** SL 1–9. **SL9 is a clamp** — same principle.
- Map each to a percentile band (e.g. SL2 → low percentile, SL7 → high-but-not-100th).
- Implementation uses calibrated bands so SL7/SL9 do not map to 100.

### Fargo

- 0–800 scale. Map to percentile with 800 as high-but-not-absolute-top (elite players can exceed).
- Similar clamping: 800 → ~95th percentile, not 100th.

### Custom Leagues

- Rating within `[scale_min, scale_max]` maps linearly to percentile, then to CLR.
- Assumes the given range represents the league’s skill span.

### Blending

- Convert each source to percentile, then to CLR (0–100000).
- Average the contributed values. More sources → more stable initial CLR.

---

## 3. Evolving CLR (Match Outcomes)

After the initial derivation, CLR is updated by **CL-registered matches** in the ledger. Three factors govern the change:

### 3.1 Wager-Based Transfer

- **Wager** = |CLR_A − CLR_B| × **K** (constant).
- **K** controls how much rating moves per match. Higher K → larger swings.
- **Winner** gains the wager; **loser** loses it.
- Expected outcome: favorite loses more than underdog gains when upset.

### 3.2 Robustness Dampening

- **Robustness** = strength of the rating (e.g. match count, Fargo robustness).
- Low robustness → rating is less reliable.
- **Dampen K** when robustness is low: small robustness ⇒ smaller effective wager.
- Prevents wild swings from few matches. Robustness is a separate design; the key point is that **rating alone cannot be trusted when robustness is low**.

### 3.3 Bell Curve Calibration

- The CLR distribution is periodically **normalized**.
- Keeps the scale stable (percentile-like) as the population changes.
- Can shift all ratings slightly (e.g. recenter or rescale).
- Prevents inflation/deflation over time.

---

## 4. Implementation Status

| Component | Status |
|-----------|--------|
| Initial derivation (percentile, APA clamp) | Implemented |
| Wager-based transfer | Planned |
| Robustness dampening | Planned |
| Bell curve calibration | Planned |

---

## 5. Data Model

- **Stored:** Integer 0–100000 (internal).
- **Displayed / used in matches:** 0–100 (drop last 3 digits).
- **Floats:** Used only in internal calculations; never stored or displayed.

---

*Document ends.*
