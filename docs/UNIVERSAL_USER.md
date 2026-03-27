# Universal User Identity Strategy

**Purpose:** A general framework for user identity, authentication, authorization, and entitlement management that reduces barrier-to-entry and promotes viral uptake — independent of any specific application domain.

**Scope:** User, role, permission, entitlement, authentication, and authorization as universal concepts for application development.

---

## 1. Universal User Identity

### 1.1 Identity That Commutes Across Applications

**Universal identity** refers to a single identity (person) that can be recognized and used across multiple applications or services. The same person, represented by a stable identifier (e.g., email, phone number, or a derived opaque ID), can move between apps without re-establishing who they are.

| Concept | Description |
|---------|-------------|
| **Commuting identity** | One identity works everywhere; participation in App A implies recognition in App B when the user chooses to use it there. |
| **Shared user schema** | User records live in a neutral, application-agnostic schema. Application-specific data (roles, entitlements, preferences) can reference this shared identity. |
| **No silos by default** | The system does not impose per-app identity fragmentation. Cross-app recognition is the default; isolation is opt-in. |

**Design principle:** Identity is owned by the person, not by the application. Applications consume identity; they do not create or own it in a siloed way.

### 1.2 Partitioned Identity as a Choice

Partitioning — keeping identities separate per application or per context — is a **design choice**, not a technological necessity. The architecture must support both:

- **Unified:** One identity, many apps. User opts into cross-app recognition.
- **Partitioned:** User (or policy) opts to keep identities separate per app, tenant, or context.

| Requirement | Description |
|-------------|-------------|
| **Opt-in partitioning** | When needed, applications can scope identity to a tenant, app, or context. This is a policy or configuration choice, not a hard constraint. |
| **Opt-in unification** | Cross-app recognition is enabled when the user or system chooses to link identities. No implicit leakage; explicit consent or policy. |
| **Technology follows choice** | The data model and APIs support both modes. Partitioning is implemented via scoping (tenant_id, app_id, scope), not by duplicating identity. |

**Key insight:** Do not build partitioning into the identity layer as a default. Build for commutation; add partitioning as a capability when required by policy, compliance, or user preference.

### 1.3 Identity vs. Participation

| Entity | Purpose |
|--------|---------|
| **User** | Represents the person. Holds identifiers (email, phone). Lives in a shared schema. Reusable across applications. |
| **Participant / Role** | Application-specific. Represents what the user *does* in that context (e.g., contributor, viewer, member). One user can have many participation roles across apps. |
| **Entitlement** | What the user or participant is allowed to do. Can be derived from role, subscription, or policy. |

Identity is who you are. Participation and entitlement are what you can do. These are distinct layers.

---

## 2. Roundtrip Authentication: Participate Without Sign-Up

### 2.1 The Problem with Traditional Registration

Traditional flows require:

- Create account
- Choose password
- Verify email
- Complete profile
- *Then* use the product

Each step is a drop-off point. Registration becomes a gate that blocks value delivery and slows viral spread.

### 2.2 Roundtrip Authentication

**Roundtrip authentication** means: the user proves control of an identifier (email or phone) by completing a roundtrip — receive a one-time code, enter it, session created. No password. No upfront form. No "create account" step.

| Step | Description |
|------|-------------|
| 1. Provide identifier | User enters email or phone number. |
| 2. Request code | System sends a one-time code (OTP) or magic link to that identifier. |
| 3. Enter code | User receives and enters the code (or clicks the link). |
| 4. Session created | System creates a session. User is now recognized. |

**Technical note:** This is effectively the second factor of 2FA without a first factor — passwordless authentication.

### 2.3 Participation-First: No Sign-Up, No Registration, No Join

A person is a **user** the moment they participate — not when they "sign up" or "register."

| Principle | Description |
|-----------|-------------|
| **Participation creates identity** | The first act of participation (entering an identifier, receiving a code, completing the roundtrip) establishes the user. There is no separate "create account" flow. |
| **Identity is retrofitted** | User records are created or augmented as the person engages. Email, phone, or other identifiers are attached when provided — not required upfront. |
| **Augmenting is optional** | Adding more identity attributes (name, preferences, etc.) is useful and can be requested over time, but is never a prerequisite for participation. |

**Design principle:** Value first, identity second. Deliver something useful immediately; collect and refine identity as part of natural engagement.

### 2.4 Recognition Without Friction

Users can participate and be recognized as active without:

- Signing up (no sign-up form)
- Registering (no registration step)
- Actively joining a network (no "join" action)

**Flow:**

1. User has a reason to engage (invited, shared link, organic encounter).
2. User provides identifier (email/phone) and completes OTP roundtrip.
3. User is recognized. Session established. Participation begins.
4. Optional: user augments profile, adds details, or links accounts — all *after* initial participation.

**Outcome:** Every completed roundtrip is an active, recognized user. No separate enrollment step. No "join" wall.

---

## 3. Barrier-to-Entry and Viral Uptake

### 3.1 Barrier-to-Entry as the Primary Growth Constraint

The biggest constraint on growth is friction before value:

- Forms, passwords, and verification steps cause drop-off.
- "Sign up to continue" blocks users before they see value.
- Registration is a tax that many users will not pay.

**Strategy:** Remove the sign-up wall. Make the first value-delivering action also the identity-establishing action.

### 3.2 Viral Mechanics Enabled by Low Friction

When identity and participation are low-friction:

| Mechanic | Description |
|----------|-------------|
| **Share-to-participate** | User A shares with User B. B completes a minimal roundtrip (identifier + OTP). B is in. No sign-up. |
| **Organic onboarding** | Encounters happen in the real world. To "complete" the encounter in the product, the new person does one roundtrip. They are onboarded without feeling like they "joined" something. |
| **Install-to-act** | Value is gated by a light action (install, enter identifier, verify). The gate is the conversion trigger — minimal friction, maximum intent. |
| **Network visibility** | New users see the broader network (inviter's connections, other participants), not just the inviter. Pool compounds; value is immediate. |

### 3.3 Exponential Pool Growth

Each new user who completes the roundtrip:

- Expands the visible pool for all participants.
- Creates reciprocal visibility (A sees B's connections; B sees A's).
- Reduces the perceived "empty network" problem for the next newcomer.

**Design goal:** Every onboard should expand the network for everyone. Early adopters see rapid growth; late joiners see a rich pool from day one.

---

## 4. Sessions, Tokens, and Persistence

### 4.1 Session Model

| Requirement | Description |
|-------------|-------------|
| **Bearer tokens** | Session is represented by a token passed in the `Authorization` header. Stateless from the client's perspective. |
| **Server-side validation** | Each request validates the token. Session store (DB or cache) holds user_id, scopes, and metadata. |
| **Persistence across restarts** | Sessions survive server restarts. Token remains valid until explicit logout or expiry. |
| **Validation endpoint** | `GET /session` (or equivalent) allows the client to validate the token and refresh session metadata (user_id, roles, entitlements). |

### 4.2 Client-Side Persistence

- Token stored securely (e.g., localStorage, secure cookie) per client constraints.
- On load: if token exists, validate with server before treating user as authenticated.
- On validation failure: clear token and session; present roundtrip flow again.

### 4.3 Logout

- Explicit logout invalidates the session server-side.
- Client clears token and session state.
- Next roundtrip creates a new session.

---

## 5. Roles, Permissions, and Entitlements

### 5.1 Roles

Roles represent *what* a user does in a context:

- **Implicit:** Derived from participation (e.g., "has completed roundtrip" → active user).
- **Explicit:** Assigned by admin or policy (e.g., moderator, contributor).

Roles can be scoped to application, tenant, or context.

### 5.2 Permissions

Permissions are fine-grained capabilities (e.g., "can edit", "can delete", "can invite"). Typically derived from roles or assigned directly.

### 5.3 Entitlements

Entitlements are *what the user is allowed to do or access* — features, quotas, tiers. Can come from:

- Role membership
- Subscription or plan
- Policy (e.g., time-based, usage-based)
- Explicit grant

**Design principle:** Entitlements are computed or looked up at decision time. Avoid hardcoding "user type" in business logic; use roles and entitlements.

### 5.4 Authorization Model

| Layer | Responsibility |
|-------|----------------|
| **Authentication** | Who is this? (Identity + session.) |
| **Authorization** | What may they do? (Roles, permissions, entitlements.) |
| **Enforcement** | Check at each protected resource. Deny by default. |

---

## 6. Implementation Guidelines

### 6.1 Identifier Types

- **Email:** Universal, async. OTP or magic link.
- **Phone:** Ubiquitous, async. SMS OTP.
- **Federation:** OAuth/OpenID when integrating with existing identity providers — still a roundtrip, just delegated.

Support at least one of email or phone. Both is preferred.

### 6.2 OTP and Magic Links

- OTP: Short-lived (e.g., 10 minutes). Single-use. Invalid after verification.
- Magic link: One-time URL that establishes session when clicked.
- Rate-limit requests to prevent abuse.

### 6.3 User Schema Design

- Separate schema for users (identity) from application-domain data.
- User table: `user_id`, `email`, `phone_number`, `created_at`, `updated_at`.
- Optional: `external_ids` for federation and identity bridging.
- Application tables reference `user_id`; they do not duplicate identity.

### 6.4 Session Schema

- `session_id` (token), `user_id`, `created_at`, `expires_at`, optional metadata.
- Optionally: `tenant_id`, `app_id`, `scope` for partitioned sessions.

---

## 7. Summary: Requirements at a Glance

| ID | Requirement |
|----|-------------|
| UU-01 | Identity SHALL be designed to commute across applications; partitioning SHALL be an opt-in choice, not a technical default. |
| UU-02 | Users SHALL be modeled in a separate, application-agnostic schema. |
| UU-03 | Authentication SHALL use identifier + OTP (or magic link) roundtrip; no password or first factor required. |
| UU-04 | A person SHALL be a user when they participate; identity SHALL be retrofitted, not required upfront. |
| UU-05 | "Sign up," "register," and "join" SHALL NOT be required for participation; the roundtrip SHALL establish recognition. |
| UU-06 | Sessions SHALL persist and survive restarts; token validation SHALL be supported. |
| UU-07 | Roles, permissions, and entitlements SHALL be modeled separately from identity; authorization SHALL enforce at decision time. |
| UU-08 | The design SHALL minimize barrier-to-entry to promote viral uptake; value delivery SHALL precede identity augmentation. |

---

*This document describes a universal approach to user identity and authentication. It is intentionally domain-agnostic and applicable to any application that benefits from low-friction, participation-first user recognition.*
