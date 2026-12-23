import io
import os
import socket
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any

import qrcode
import qrcode.image.svg
from fastapi import (
    Depends,
    FastAPI,
    File,
    Form,
    Header,
    HTTPException,
    Query,
    Request,
    UploadFile,
    WebSocket,
    WebSocketDisconnect,
    status,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, HTMLResponse, Response
from pydantic import BaseModel

import ai_engine
import database
import security

UPLOAD_DIR = Path(__file__).parent / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
MOBILE_HTML_PATH = Path(__file__).parent / "mobile.html"
ADMIN_HTML_PATH = Path(__file__).parent / "admin.html"
SITE_DIR = Path(__file__).parent / "site"

database.init_db()

app = FastAPI(title="Kanso Cloud Sync & AI Backend", version="0.3.0")

allowed_origins_raw = os.getenv("KANSO_ALLOWED_ORIGINS", "*").strip()
allowed_origins = ["*"] if allowed_origins_raw == "*" else [o.strip() for o in allowed_origins_raw.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
    if forwarded:
        return forwarded
    return request.client.host if request.client else "unknown"


def _extract_bearer(authorization: str | None) -> str:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required.")
    return authorization.split(" ", 1)[1].strip()


def get_current_user(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    token = _extract_bearer(authorization)
    claims = security.decode_access_token(token)
    user = database.get_user_by_id(claims.get("sub", ""))
    if not user or not user.get("is_active"):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Account inactive or not found.")
    return user


def require_admin(user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
    if user.get("role") != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required.")
    return user


class ConnectionHub:
    """Strictly isolates WebSocket rooms by authenticated user_id."""

    def __init__(self) -> None:
        self.rooms: dict[str, list[tuple[WebSocket, str]]] = {}
        self.user_states: dict[str, dict[str, Any]] = {}

    def status_payload(self, user_id: str) -> dict[str, Any]:
        conns = self.rooms.get(user_id, [])
        desktop_online = any(role == "desktop" for _, role in conns)
        mobile_count = sum(1 for _, role in conns if role == "mobile")
        return {
            "type": "device_status",
            "desktopOnline": desktop_online,
            "mobileCount": mobile_count,
        }

    async def connect(self, ws: WebSocket, user_id: str, role: str) -> None:
        await ws.accept()
        self.rooms.setdefault(user_id, []).append((ws, role))
        state = self.user_states.get(
            user_id,
            {"tabs": [], "workspaces": [], "activeTabId": None, "activeWorkspaceId": None},
        )
        await ws.send_json({"type": "tabs_state", **state})
        await self.broadcast(user_id, self.status_payload(user_id))

    def disconnect(self, ws: WebSocket, user_id: str) -> None:
        conns = [(c, r) for c, r in self.rooms.get(user_id, []) if c is not ws]
        if conns:
            self.rooms[user_id] = conns
        else:
            self.rooms.pop(user_id, None)

    async def broadcast(self, user_id: str, message: dict[str, Any], target_role: str | None = None) -> None:
        dead: list[WebSocket] = []
        for client, role in self.rooms.get(user_id, []):
            if target_role and role != target_role:
                continue
            try:
                await client.send_json(message)
            except Exception:
                dead.append(client)
        if dead:
            self.rooms[user_id] = [(c, r) for c, r in self.rooms.get(user_id, []) if c not in dead]


hub = ConnectionHub()


def get_lan_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except Exception:
        return "127.0.0.1"


def make_qr_svg(url: str) -> str:
    factory = qrcode.image.svg.SvgPathImage
    img = qrcode.make(url, image_factory=factory, box_size=10, border=2)
    buf = io.BytesIO()
    img.save(buf)
    return buf.getvalue().decode("utf-8")


# --- Health & Static Web Consoles ---
@app.get("/", response_class=HTMLResponse)
def serve_download_site() -> HTMLResponse:
    index_path = SITE_DIR / "index.html"
    if not index_path.exists():
        return HTMLResponse("<h1>Kanso Download Portal</h1>", status_code=200)
    return HTMLResponse(index_path.read_text(encoding="utf-8"))


@app.get("/config.js")
def serve_download_config() -> Response:
    cfg_path = SITE_DIR / "config.js"
    if not cfg_path.exists():
        return Response("window.KANSO_CONFIG = {};", media_type="application/javascript")
    return Response(cfg_path.read_text(encoding="utf-8"), media_type="application/javascript")


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "service": "kanso-cloud-backend",
        "db": "sqlite" if database.IS_SQLITE else "postgresql",
    }


@app.get("/mobile", response_class=HTMLResponse)
def serve_mobile() -> HTMLResponse:
    if not MOBILE_HTML_PATH.exists():
        return HTMLResponse("<h1>Kanso Mobile UI not found</h1>", status_code=404)
    return HTMLResponse(MOBILE_HTML_PATH.read_text(encoding="utf-8"))


@app.get("/admin", response_class=HTMLResponse)
def serve_admin() -> HTMLResponse:
    if not ADMIN_HTML_PATH.exists():
        return HTMLResponse("<h1>Kanso Admin Console not found</h1>", status_code=404)
    return HTMLResponse(ADMIN_HTML_PATH.read_text(encoding="utf-8"))


# --- Authentication Routes ---
class RegisterReq(BaseModel):
    email: str
    password: str
    name: str = ""


class LoginReq(BaseModel):
    email: str
    password: str


def _public_user(user: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": user["id"],
        "email": user["email"],
        "name": user["name"],
        "role": user["role"],
        "login_count": user["login_count"],
        "created_at": user["created_at"],
        "last_login_at": user["last_login_at"],
    }


@app.post("/api/auth/register")
def register(req: RegisterReq, request: Request) -> dict[str, Any]:
    ip = _client_ip(request)
    security.rate_limiter.check(f"register:{ip}", max_requests=8, window_seconds=60)

    email = security.validate_email(req.email)
    password = security.validate_password(req.password)
    name = (req.name or email.split("@")[0]).strip() or "Kanso User"

    if database.get_user_by_email(email):
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    # Grant admin ONLY via KANSO_ADMIN_EMAILS or if this is the very first founder account
    is_first_account = database.count_users() == 0
    role = "admin" if (security.is_admin_email(email) or is_first_account) else "user"

    pw_hash = security.hash_password(password)
    user = database.create_user(email=email, name=name, password_hash=pw_hash, role=role)
    database.record_login_attempt(
        user_id=user["id"],
        email=email,
        success=True,
        ip_address=ip,
        user_agent=request.headers.get("user-agent", ""),
    )
    database.record_usage_event(user["id"], "account_created", f"role={role}")
    token = security.create_access_token(user["id"], user["email"], user["role"])
    return {"token": token, "user": _public_user(user)}


@app.post("/api/auth/login")
def login(req: LoginReq, request: Request) -> dict[str, Any]:
    ip = _client_ip(request)
    security.rate_limiter.check(f"login:{ip}", max_requests=10, window_seconds=60)

    email = security.validate_email(req.email)
    user = database.get_user_by_email(email)
    ua = request.headers.get("user-agent", "")

    if not user or not user.get("is_active") or not security.verify_password(req.password, user["password_hash"]):
        database.record_login_attempt(
            user_id=user["id"] if user else None,
            email=email,
            success=False,
            ip_address=ip,
            user_agent=ua,
        )
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password.")

    promote_role = "admin" if security.is_admin_email(email) and user["role"] != "admin" else None
    database.record_login_attempt(
        user_id=user["id"],
        email=email,
        success=True,
        ip_address=ip,
        user_agent=ua,
        promote_role=promote_role,
    )
    updated = database.get_user_by_id(user["id"]) or user
    token = security.create_access_token(updated["id"], updated["email"], updated["role"])
    return {"token": token, "user": _public_user(updated)}


@app.get("/api/auth/me")
def get_me(user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
    return {"user": _public_user(user)}


# --- Pairing & Authenticated WebSocket Hub ---
@app.get("/api/pairing")
def get_pairing(request: Request, user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
    host_header = request.headers.get("host", "")
    is_local = host_header.startswith("127.0.0.1") or host_header.startswith("localhost")
    if is_local:
        ip = get_lan_ip()
        mobile_url = f"http://{ip}:8765/mobile"
    else:
        scheme = request.headers.get("x-forwarded-proto", request.url.scheme)
        mobile_url = f"{scheme}://{host_header}/mobile"

    return {
        "mobileUrl": mobile_url,
        "qrSvg": make_qr_svg(mobile_url),
        **hub.status_payload(user["id"]),
    }


@app.websocket("/ws/{role}")
async def websocket_endpoint(ws: WebSocket, role: str, token: str = Query(default="")) -> None:
    try:
        claims = security.decode_access_token(token)
        user = database.get_user_by_id(claims.get("sub", ""))
        if not user or not user.get("is_active"):
            await ws.close(code=4401)
            return
    except HTTPException:
        await ws.close(code=4401)
        return

    user_id = user["id"]
    clean_role = "mobile" if role == "mobile" else "desktop"
    await hub.connect(ws, user_id, clean_role)
    database.record_usage_event(user_id, "ws_connect", clean_role)

    try:
        while True:
            data = await ws.receive_json()
            msg_type = data.get("type")

            if msg_type == "tabs_state" and clean_role == "desktop":
                hub.user_states[user_id] = {
                    "tabs": data.get("tabs", [])[:60],
                    "workspaces": data.get("workspaces", [])[:20],
                    "activeTabId": data.get("activeTabId"),
                    "activeWorkspaceId": data.get("activeWorkspaceId"),
                    "locked": bool(data.get("locked", False)),
                    "hasPin": bool(data.get("hasPin", False)),
                }
                await hub.broadcast(
                    user_id,
                    {"type": "tabs_state", **hub.user_states[user_id]},
                    target_role="mobile",
                )

            elif msg_type == "remote_command":
                target = "desktop" if clean_role == "mobile" else "mobile"
                await hub.broadcast(user_id, data, target_role=target)

            elif msg_type == "ping":
                await ws.send_json({"type": "pong"})

    except WebSocketDisconnect:
        hub.disconnect(ws, user_id)
        await hub.broadcast(user_id, hub.status_payload(user_id))
    except Exception:
        hub.disconnect(ws, user_id)
        await hub.broadcast(user_id, hub.status_payload(user_id))


# --- Two-Way Drop Zone (Per-User Isolated + 25 MB Guard) ---
class DropNoteReq(BaseModel):
    kind: str = "note"
    name: str = "Quick Note"
    detail: str
    sender: str = "desktop"


@app.get("/api/drop")
def list_drop(user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
    return {"items": database.list_drop_items(user["id"])}


@app.post("/api/drop/note")
async def create_drop_note(
    req: DropNoteReq,
    user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    item = {
        "id": f"drop-{uuid.uuid4().hex[:10]}",
        "user_id": user["id"],
        "kind": req.kind[:32],
        "name": req.name[:255],
        "detail": req.detail[:8000],
        "file_path": "",
        "size_bytes": len(req.detail.encode("utf-8")),
        "sender": req.sender[:32],
        "created_at": datetime.now().strftime("%I:%M %p"),
    }
    database.add_drop_item(item)
    database.record_usage_event(user["id"], "drop_note", req.sender)
    await hub.broadcast(user["id"], {"type": "drop_added", "item": item})
    return {"item": item}


@app.post("/api/drop/upload")
async def upload_drop_file(
    file: UploadFile = File(...),
    sender: str = Form("desktop"),
    user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    content = await file.read(security.MAX_UPLOAD_BYTES + 1)
    if len(content) > security.MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="File exceeds 25 MB limit.")

    safe_name = os.path.basename(file.filename or "shared-file").strip() or "shared-file"
    item_id = f"drop-{uuid.uuid4().hex[:10]}"
    stored_name = f"{user['id']}_{item_id}_{safe_name}"
    dest = (UPLOAD_DIR / stored_name).resolve()
    if dest.parent != UPLOAD_DIR.resolve():
        raise HTTPException(status_code=400, detail="Invalid filename.")

    dest.write_bytes(content)

    size_kb = len(content) / 1024
    size_label = f"{size_kb:.1f} KB" if size_kb < 1024 else f"{size_kb / 1024:.2f} MB"

    item = {
        "id": item_id,
        "user_id": user["id"],
        "kind": "file",
        "name": safe_name[:255],
        "detail": f"{size_label} • From {sender.capitalize()}",
        "file_path": stored_name,
        "size_bytes": len(content),
        "sender": sender[:32],
        "created_at": datetime.now().strftime("%I:%M %p"),
    }
    database.add_drop_item(item)
    database.record_usage_event(user["id"], "drop_upload", f"{len(content)}B")
    await hub.broadcast(user["id"], {"type": "drop_added", "item": item})
    return {"item": item}


@app.get("/api/drop/file/{item_id}")
def download_drop_file(
    item_id: str,
    token: str = Query(default=""),
    authorization: str | None = Header(default=None),
) -> FileResponse:
    raw_token = token or (authorization.split(" ", 1)[1].strip() if authorization and authorization.lower().startswith("bearer ") else "")
    if not raw_token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required.")
    claims = security.decode_access_token(raw_token)
    user_id = claims.get("sub", "")

    item = database.get_drop_item(item_id, user_id)
    if not item or not item.get("file_path"):
        raise HTTPException(status_code=404, detail="File not found.")
    file_path = (UPLOAD_DIR / item["file_path"]).resolve()
    if not file_path.exists() or file_path.parent != UPLOAD_DIR.resolve():
        raise HTTPException(status_code=404, detail="File missing on disk.")
    return FileResponse(path=file_path, filename=item["name"])


@app.delete("/api/drop/{item_id}")
async def remove_drop_item(item_id: str, user: dict[str, Any] = Depends(get_current_user)) -> dict[str, bool]:
    item = database.get_drop_item(item_id, user["id"])
    if not item:
        raise HTTPException(status_code=404, detail="Item not found.")
    if item.get("file_path"):
        fp = (UPLOAD_DIR / item["file_path"]).resolve()
        if fp.exists() and fp.parent == UPLOAD_DIR.resolve():
            fp.unlink(missing_ok=True)
    database.delete_drop_item(item_id, user["id"])
    await hub.broadcast(user["id"], {"type": "drop_deleted", "id": item_id})
    return {"ok": True}


# --- Cloud Sync for Notes & Bookmarks ---
class NotesSyncReq(BaseModel):
    notes: list[dict[str, Any]]


@app.get("/api/notes")
def get_cloud_notes(user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
    rows = database.list_notes(user["id"])
    clean = [
        {"id": r["id"].split(":", 1)[-1], "title": r["title"], "content": r["content"], "updatedAt": r["updated_at"]}
        for r in rows
    ]
    return {"notes": clean}


@app.put("/api/notes")
def put_cloud_notes(req: NotesSyncReq, user: dict[str, Any] = Depends(get_current_user)) -> dict[str, bool]:
    database.replace_notes(user["id"], req.notes)
    return {"ok": True}


class BookmarksSyncReq(BaseModel):
    bookmarks: list[dict[str, Any]]


@app.get("/api/bookmarks")
def get_cloud_bookmarks(user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
    rows = database.list_bookmarks(user["id"])
    clean = [
        {"id": r["id"].split(":", 1)[-1], "title": r["title"], "url": r["url"], "favicon": r["favicon"]}
        for r in rows
    ]
    return {"bookmarks": clean}


@app.put("/api/bookmarks")
def put_cloud_bookmarks(req: BookmarksSyncReq, user: dict[str, Any] = Depends(get_current_user)) -> dict[str, bool]:
    database.replace_bookmarks(user["id"], req.bookmarks)
    return {"ok": True}


# --- Per-User Semantic History Search ---
class HistoryRecordReq(BaseModel):
    url: str
    title: str
    snippet: str = ""


@app.post("/api/history/record")
def record_history(
    req: HistoryRecordReq,
    user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, bool]:
    if not req.url or req.url.startswith("kanso://"):
        return {"ok": False}
    database.add_history(
        user_id=user["id"],
        url=req.url[:2000],
        title=(req.title or req.url)[:500],
        snippet=req.snippet,
        visited_at=datetime.now().strftime("%b %d, %I:%M %p"),
    )
    return {"ok": True}


@app.get("/api/history/search")
def search_history(
    q: str = "",
    user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    rows = database.list_history(user["id"], limit=250)
    if not q.strip():
        return {"results": rows[:20]}
    return {"results": ai_engine.semantic_search_history(q, rows, top_k=12)}


# --- AI / RAG & Multi-Tab Synthesis (Rate-Limited) ---
class RagReq(BaseModel):
    question: str
    title: str = "Webpage"
    url: str = ""
    page_text: str = ""
    api_key: str = ""


@app.post("/api/ai/rag")
async def ai_rag(
    req: RagReq,
    request: Request,
    user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    security.rate_limiter.check(f"ai:{user['id']}:{_client_ip(request)}", max_requests=30, window_seconds=60)
    api_key = req.api_key.strip() or os.getenv("KANSO_GEMINI_KEY", "").strip()
    database.record_usage_event(user["id"], "ai_rag", req.title[:100])
    try:
        return await ai_engine.answer_with_rag(
            question=req.question,
            title=req.title,
            url=req.url,
            page_text=req.page_text,
            api_key=api_key,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


class SynthesizeTab(BaseModel):
    title: str = "Tab"
    url: str = ""
    text: str = ""


class SynthesizeReq(BaseModel):
    tabs: list[SynthesizeTab]
    api_key: str = ""


@app.post("/api/ai/synthesize")
async def ai_synthesize(
    req: SynthesizeReq,
    request: Request,
    user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    security.rate_limiter.check(f"ai:{user['id']}:{_client_ip(request)}", max_requests=20, window_seconds=60)
    api_key = req.api_key.strip() or os.getenv("KANSO_GEMINI_KEY", "").strip()
    database.record_usage_event(user["id"], "ai_synthesize", f"{len(req.tabs)} tabs")
    try:
        return await ai_engine.synthesize_multiple_tabs(
            tabs_payload=[t.model_dump() for t in req.tabs],
            api_key=api_key,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


class ClusterTabsReq(BaseModel):
    tabs: list[dict[str, Any]]


@app.post("/api/ai/cluster-tabs")
def ai_cluster_tabs(
    req: ClusterTabsReq,
    user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    database.record_usage_event(user["id"], "ai_cluster", f"{len(req.tabs)} tabs")
    return {"groups": ai_engine.cluster_tabs_ml(req.tabs)}


# --- Admin Analytics Endpoints (Strict role == 'admin') ---
@app.get("/api/admin/overview")
def admin_overview(admin_user: dict[str, Any] = Depends(require_admin)) -> dict[str, Any]:
    return database.get_admin_overview()


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8765"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
