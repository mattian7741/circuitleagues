"""
OTP delivery via SMTP (email) and console log (SMS).

- Email: SMTP when configured; else log to stderr.
- SMS: No-op — always logs to stderr (Twilio not implemented).
"""

import os
import re
import smtplib
import sys
import traceback
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional

# ---------------------------------------------------------------------------
# Configuration (from env)
# ---------------------------------------------------------------------------

def _env(key: str, default: Optional[str] = None) -> Optional[str]:
    v = os.environ.get(key)
    return v.strip() if v and isinstance(v, str) else default


def _is_email(identifier: str) -> bool:
    return bool(re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", identifier.strip()))


def _to_e164(identifier: str) -> str:
    """Normalize phone to E.164. Assumes US (+1) if 10 digits."""
    digits = re.sub(r"\D", "", identifier.strip())
    if not digits:
        return ""
    default_cc = _env("DEFAULT_PHONE_COUNTRY", "1").lstrip("+")
    if len(digits) == 10 and digits[0] != "1":
        return f"+{default_cc}{digits}"
    if len(digits) == 11 and digits[0] == "1":
        return f"+{digits}"
    return f"+{default_cc}{digits}"


# ---------------------------------------------------------------------------
# SMTP
# ---------------------------------------------------------------------------

def _smtp_configured() -> bool:
    host = _env("SMTP_HOST")
    from_email = _env("SMTP_FROM_EMAIL")
    return bool(host and from_email)


def _send_via_smtp(to_email: str, code: str) -> bool:
    host = _env("SMTP_HOST")
    port = int(_env("SMTP_PORT") or "587")
    user = _env("SMTP_USER")
    password = _env("SMTP_PASSWORD")
    from_email = _env("SMTP_FROM_EMAIL") or "noreply@circuitleagues.local"
    use_tls = (_env("SMTP_USE_TLS") or "true").lower() in ("true", "1", "yes")

    subject = "Your CircuitLeagues code"
    body = f"Your verification code is: {code}\n\nIt expires in 10 minutes."

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = from_email
    msg["To"] = to_email
    msg.attach(MIMEText(body, "plain"))

    try:
        if port == 465:
            # Port 465: SSL from the start (SMTP_SSL)
            with smtplib.SMTP_SSL(host, port) as server:
                if user and password:
                    server.login(user, password)
                server.sendmail(from_email, to_email, msg.as_string())
        elif use_tls:
            # Port 587: plain then STARTTLS
            with smtplib.SMTP(host, port) as server:
                server.starttls()
                if user and password:
                    server.login(user, password)
                server.sendmail(from_email, to_email, msg.as_string())
        else:
            with smtplib.SMTP(host, port) as server:
                if user and password:
                    server.login(user, password)
                server.sendmail(from_email, to_email, msg.as_string())
        return True
    except Exception as e:
        sys.stderr.write(f"\n>>> [Auth] SMTP failed: {e}\n{traceback.format_exc()}\n")
        sys.stderr.flush()
        return False


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def send_otp(identifier: str, code: str) -> bool:
    """
    Send OTP to identifier (email or phone).
    Returns True if sent successfully (or dev fallback used).
    """
    identifier = identifier.strip()
    if _is_email(identifier):
        if _smtp_configured():
            if _send_via_smtp(identifier, code):
                return True
            # SMTP failed — surface error to caller (503)
            return False
        # Fallback: dev log when SMTP not configured
        sys.stderr.write(f"\n>>> [Auth] OTP for {identifier}: {code} <<<\n")
        sys.stderr.flush()
        return True

    # Phone: no-op, log to console only (SMS API not implemented)
    to_phone = _to_e164(identifier)
    if not to_phone:
        return False
    sys.stderr.write(f"\n>>> [Auth] OTP (SMS) for {to_phone}: {code} <<<\n")
    sys.stderr.flush()
    return True
