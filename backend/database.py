import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    create_engine,
    desc,
    func,
    select,
    update,
    delete,
)
from sqlalchemy.engine import Engine

DEFAULT_SQLITE = f"sqlite:///{(Path(__file__).parent / 'kanso_sync.db').as_posix()}"


def _resolve_db_url() -> str:
    raw = os.getenv("DATABASE_URL", "").strip()
    if not raw:
        return DEFAULT_SQLITE
    if raw.startswith("postgres://"):
        return raw.replace("postgres://", "postgresql+psycopg://", 1)
    if raw.startswith("postgresql://"):
        return raw.replace("postgresql://", "postgresql+psycopg://", 1)
    return raw


DATABASE_URL = _resolve_db_url()
IS_SQLITE = DATABASE_URL.startswith("sqlite")

engine: Engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if IS_SQLITE else {},
    pool_pre_ping=True,
)

metadata = MetaData()

users_tbl = Table(
    "users",
    metadata,
    Column("id", String(64), primary_key=True),
    Column("email", String(255), nullable=False, unique=True, index=True),
    Column("name", String(120), nullable=False),
    Column("password_hash", String(255), nullable=False),
    Column("role", String(32), nullable=False, default="user"),
    Column("is_active", Boolean, nullable=False, default=True),
    Column("login_count", Integer, nullable=False, default=0),
    Column("created_at", DateTime(timezone=True), nullable=False),
    Column("last_login_at", DateTime(timezone=True), nullable=True),
)

login_logs_tbl = Table(
    "login_logs",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("user_id", String(64), nullable=True, index=True),
    Column("email", String(255), nullable=False, index=True),
    Column("success", Boolean, nullable=False),
    Column("ip_address", String(120), nullable=False),
    Column("user_agent", String(255), nullable=False, default=""),
    Column("created_at", DateTime(timezone=True), nullable=False),
)

usage_events_tbl = Table(
    "usage_events",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("user_id", String(64), nullable=False, index=True),
    Column("event_type", String(64), nullable=False, index=True),
    Column("detail", String(255), nullable=False, default=""),
    Column("created_at", DateTime(timezone=True), nullable=False),
)

history_tbl = Table(
    "history",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("user_id", String(64), nullable=False, index=True),
    Column("url", Text, nullable=False),
    Column("title", Text, nullable=False),
    Column("snippet", Text, nullable=False, default=""),
    Column("visited_at", String(64), nullable=False),
    Column("updated_at", DateTime(timezone=True), nullable=False),
)

drop_items_tbl = Table(
    "drop_items",
    metadata,
    Column("id", String(64), primary_key=True),
    Column("user_id", String(64), nullable=False, index=True),
    Column("kind", String(32), nullable=False),
    Column("name", String(255), nullable=False),
    Column("detail", Text, nullable=False),
    Column("file_path", String(512), nullable=False, default=""),
    Column("size_bytes", Integer, nullable=False, default=0),
    Column("sender", String(32), nullable=False, default="desktop"),
    Column("created_at", String(64), nullable=False),
)

notes_tbl = Table(
    "user_notes",
    metadata,
    Column("id", String(64), primary_key=True),
    Column("user_id", String(64), nullable=False, index=True),
    Column("title", String(255), nullable=False),
    Column("content", Text, nullable=False, default=""),
    Column("updated_at", String(64), nullable=False),
)

bookmarks_tbl = Table(
    "user_bookmarks",
    metadata,
    Column("id", String(64), primary_key=True),
    Column("user_id", String(64), nullable=False, index=True),
    Column("title", String(255), nullable=False),
    Column("url", Text, nullable=False),
    Column("favicon", Text, nullable=False, default=""),
    Column("created_at", String(64), nullable=False),
)


def init_db() -> None:
    # Check legacy single-user tables in SQLite if present without user_id; migrate cleanly by rebuilding empty if schema mismatch
    if IS_SQLITE:
        with engine.connect() as conn:
            for tbl_name in ("history", "drop_items"):
                res = conn.exec_driver_sql(f"PRAGMA table_info({tbl_name})").fetchall()
                if res and not any(col[1] == "user_id" for col in res):
                    conn.exec_driver_sql(f"DROP TABLE {tbl_name}")
            conn.commit()
    metadata.create_all(engine)


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _row_to_dict(row: Any) -> dict[str, Any]:
    d = dict(row._mapping)
    for k, v in list(d.items()):
        if isinstance(v, datetime):
            d[k] = v.isoformat()
    return d


# --- Users & Auth ---
def count_users() -> int:
    with engine.connect() as conn:
        return int(conn.execute(select(func.count()).select_from(users_tbl)).scalar() or 0)


def get_user_by_email(email: str) -> dict[str, Any] | None:
    with engine.connect() as conn:
        row = conn.execute(select(users_tbl).where(users_tbl.c.email == email)).first()
        return _row_to_dict(row) if row else None


def get_user_by_id(user_id: str) -> dict[str, Any] | None:
    with engine.connect() as conn:
        row = conn.execute(select(users_tbl).where(users_tbl.c.id == user_id)).first()
        return _row_to_dict(row) if row else None


def create_user(email: str, name: str, password_hash: str, role: str = "user") -> dict[str, Any]:
    user = {
        "id": f"usr-{uuid.uuid4().hex[:12]}",
        "email": email,
        "name": name[:120],
        "password_hash": password_hash,
        "role": role,
        "is_active": True,
        "login_count": 1,
        "created_at": utcnow(),
        "last_login_at": utcnow(),
    }
    with engine.begin() as conn:
        conn.execute(users_tbl.insert().values(**user))
    return get_user_by_id(user["id"])  # type: ignore[return-value]


def record_login_attempt(
    user_id: str | None,
    email: str,
    success: bool,
    ip_address: str,
    user_agent: str,
    promote_role: str | None = None,
) -> None:
    with engine.begin() as conn:
        conn.execute(
            login_logs_tbl.insert().values(
                user_id=user_id,
                email=email,
                success=success,
                ip_address=ip_address[:120],
                user_agent=(user_agent or "")[:255],
                created_at=utcnow(),
            )
        )
        if success and user_id:
            vals: dict[str, Any] = {
                "last_login_at": utcnow(),
                "login_count": users_tbl.c.login_count + 1,
            }
            if promote_role:
                vals["role"] = promote_role
            conn.execute(update(users_tbl).where(users_tbl.c.id == user_id).values(**vals))


def record_usage_event(user_id: str, event_type: str, detail: str = "") -> None:
    with engine.begin() as conn:
        conn.execute(
            usage_events_tbl.insert().values(
                user_id=user_id,
                event_type=event_type[:64],
                detail=detail[:255],
                created_at=utcnow(),
            )
        )


# --- History (Strict user_id Isolation) ---
def add_history(user_id: str, url: str, title: str, snippet: str, visited_at: str) -> None:
    with engine.begin() as conn:
        existing = conn.execute(
            select(history_tbl.c.id).where(history_tbl.c.user_id == user_id, history_tbl.c.url == url)
        ).first()
        if existing:
            conn.execute(
                update(history_tbl)
                .where(history_tbl.c.id == existing[0], history_tbl.c.user_id == user_id)
                .values(title=title, snippet=snippet[:4000], visited_at=visited_at, updated_at=utcnow())
            )
        else:
            conn.execute(
                history_tbl.insert().values(
                    user_id=user_id,
                    url=url,
                    title=title,
                    snippet=snippet[:4000],
                    visited_at=visited_at,
                    updated_at=utcnow(),
                )
            )


def list_history(user_id: str, limit: int = 250) -> list[dict[str, Any]]:
    with engine.connect() as conn:
        rows = conn.execute(
            select(history_tbl)
            .where(history_tbl.c.user_id == user_id)
            .order_by(desc(history_tbl.c.updated_at))
            .limit(limit)
        ).fetchall()
        return [_row_to_dict(r) for r in rows]


# --- Drop Zone (Strict user_id Isolation) ---
def add_drop_item(item: dict[str, Any]) -> dict[str, Any]:
    with engine.begin() as conn:
        conn.execute(drop_items_tbl.insert().values(**item))
    return item


def list_drop_items(user_id: str, limit: int = 60) -> list[dict[str, Any]]:
    with engine.connect() as conn:
        rows = conn.execute(
            select(drop_items_tbl)
            .where(drop_items_tbl.c.user_id == user_id)
            .order_by(desc(drop_items_tbl.c.id))
            .limit(limit)
        ).fetchall()
        return [_row_to_dict(r) for r in rows]


def get_drop_item(item_id: str, user_id: str) -> dict[str, Any] | None:
    with engine.connect() as conn:
        row = conn.execute(
            select(drop_items_tbl).where(drop_items_tbl.c.id == item_id, drop_items_tbl.c.user_id == user_id)
        ).first()
        return _row_to_dict(row) if row else None


def delete_drop_item(item_id: str, user_id: str) -> None:
    with engine.begin() as conn:
        conn.execute(
            delete(drop_items_tbl).where(drop_items_tbl.c.id == item_id, drop_items_tbl.c.user_id == user_id)
        )


# --- Cloud Notes & Bookmarks Sync ---
def list_notes(user_id: str) -> list[dict[str, Any]]:
    with engine.connect() as conn:
        rows = conn.execute(select(notes_tbl).where(notes_tbl.c.user_id == user_id)).fetchall()
        return [_row_to_dict(r) for r in rows]


def replace_notes(user_id: str, notes: list[dict[str, Any]]) -> None:
    with engine.begin() as conn:
        conn.execute(delete(notes_tbl).where(notes_tbl.c.user_id == user_id))
        if notes:
            conn.execute(
                notes_tbl.insert(),
                [
                    {
                        "id": f"{user_id}:{n['id']}",
                        "user_id": user_id,
                        "title": str(n.get("title", "Untitled"))[:255],
                        "content": str(n.get("content", "")),
                        "updated_at": str(n.get("updatedAt", ""))[:64],
                    }
                    for n in notes[:100]
                ],
            )


def list_bookmarks(user_id: str) -> list[dict[str, Any]]:
    with engine.connect() as conn:
        rows = conn.execute(select(bookmarks_tbl).where(bookmarks_tbl.c.user_id == user_id)).fetchall()
        return [_row_to_dict(r) for r in rows]


def replace_bookmarks(user_id: str, bookmarks: list[dict[str, Any]]) -> None:
    with engine.begin() as conn:
        conn.execute(delete(bookmarks_tbl).where(bookmarks_tbl.c.user_id == user_id))
        if bookmarks:
            conn.execute(
                bookmarks_tbl.insert(),
                [
                    {
                        "id": f"{user_id}:{b['id']}",
                        "user_id": user_id,
                        "title": str(b.get("title", ""))[:255],
                        "url": str(b.get("url", "")),
                        "favicon": str(b.get("favicon", "")),
                        "created_at": str(b.get("createdAt", ""))[:64],
                    }
                    for b in bookmarks[:300]
                ],
            )


# --- Admin Analytics Queries ---
def get_admin_overview() -> dict[str, Any]:
    with engine.connect() as conn:
        total_users = int(conn.execute(select(func.count()).select_from(users_tbl)).scalar() or 0)
        total_logins = int(
            conn.execute(
                select(func.count()).select_from(login_logs_tbl).where(login_logs_tbl.c.success.is_(True))
            ).scalar()
            or 0
        )
        failed_logins = int(
            conn.execute(
                select(func.count()).select_from(login_logs_tbl).where(login_logs_tbl.c.success.is_(False))
            ).scalar()
            or 0
        )
        total_events = int(conn.execute(select(func.count()).select_from(usage_events_tbl)).scalar() or 0)
        total_drops = int(conn.execute(select(func.count()).select_from(drop_items_tbl)).scalar() or 0)

        recent_users = [
            {k: v for k, v in _row_to_dict(r).items() if k != "password_hash"}
            for r in conn.execute(select(users_tbl).order_by(desc(users_tbl.c.last_login_at)).limit(100)).fetchall()
        ]
        recent_logins = [
            _row_to_dict(r)
            for r in conn.execute(select(login_logs_tbl).order_by(desc(login_logs_tbl.c.id)).limit(50)).fetchall()
        ]
        recent_events = [
            _row_to_dict(r)
            for r in conn.execute(select(usage_events_tbl).order_by(desc(usage_events_tbl.c.id)).limit(50)).fetchall()
        ]

    return {
        "metrics": {
            "totalUsers": total_users,
            "successfulLogins": total_logins,
            "failedLogins": failed_logins,
            "totalUsageEvents": total_events,
            "totalDropItems": total_drops,
        },
        "users": recent_users,
        "recentLogins": recent_logins,
        "recentEvents": recent_events,
    }
