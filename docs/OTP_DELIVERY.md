# OTP Delivery (Identity + Session Roundtrip)

CircuitLeagues uses a passwordless identity roundtrip: user provides email or phone → receives OTP → enters OTP → session created. No passwords, no first factor.

## Delivery Channels

| Channel | When Used | Config |
|---------|-----------|--------|
| **SMTP** | Email identifiers (e.g., `user@example.com`) | `SMTP_HOST`, `SMTP_FROM_EMAIL`, etc. |
| **Console log** | Phone identifiers (e.g., `415-555-1234`) | No config; SMS is a no-op, code logged to terminal |

## Configuration

### Email (SMTP)

Add to `.env`:

```
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-smtp-user
SMTP_PASSWORD=your-smtp-password
SMTP_FROM_EMAIL=noreply@circuitleagues.example.com
SMTP_USE_TLS=true
```

- **SMTP_HOST**, **SMTP_FROM_EMAIL** are required.
- **SMTP_USER**, **SMTP_PASSWORD** are optional (for authenticated SMTP).
- **SMTP_USE_TLS** defaults to `true`; use `false` for legacy `smtp://` on port 25.
- **Port 465** uses SSL from the start (SMTP_SSL). Port 587 uses STARTTLS.

### SMS (Phone)

SMS delivery is currently a **no-op**. OTPs for phone identifiers are always logged to the server console (stderr). Copy the code from the terminal during development.

- **DEFAULT_PHONE_COUNTRY** (default `1`): When user enters a 10-digit number without country code, it is prefixed with `+1` (US). Change for other regions.

### Dev Mode (Email)

Leave `SMTP_*` unset (or empty). OTPs for email will be printed to stderr so you can copy them during local development.

---

*See [FUNCTIONAL_SPECIFICATION.md](./FUNCTIONAL_SPECIFICATION.md) for AUTH-01–AUTH-09.*
