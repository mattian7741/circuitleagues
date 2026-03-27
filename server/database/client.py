"""
Database client. Postgres (Neon) via SQLAlchemy.
"""

import os
from contextlib import contextmanager

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

_database_url = os.environ.get("DATABASE_URL")


def _get_url() -> str:
    if _database_url:
        url = _database_url
        if "sslmode=" not in url:
            url = f"{url}?sslmode=require" if "?" not in url else f"{url}&sslmode=require"
        return url
    host = os.environ.get("PGHOST")
    if host:
        user = os.environ.get("PGUSER", "")
        pw = os.environ.get("PGPASSWORD", "")
        db = os.environ.get("PGDATABASE", "neondb")
        port = os.environ.get("PGPORT", "5432")
        auth = f"{user}:{pw}@" if user or pw else ""
        return f"postgresql://{auth}{host}:{port}/{db}?sslmode=require"
    from pathlib import Path

    p = Path(__file__).resolve().parent.parent / "data" / "app.db"
    return f"sqlite:///{p}"


engine = create_engine(_get_url(), pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@contextmanager
def get_db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
