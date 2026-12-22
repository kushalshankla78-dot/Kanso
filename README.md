# Kanso — AI-Native Spatial Browser & Cross-Device Sync Ecosystem

**Kanso** is a cross-platform, AI-powered desktop browser paired with a Python FastAPI ML/RAG backend and a React Native (Expo) mobile companion app. Designed with an Apple-inspired Liquid Glass interface, it combines semantic history search, TF-IDF retrieval-augmented generation (RAG), multi-tab research synthesis, and real-time WebSocket remote control & file sharing between PC and mobile.

---

## Architecture

```mermaid
flowchart LR
    Desktop["Kanso Desktop\n(Electron + React + Tailwind)"] <-->|REST + WebSockets| Backend["FastAPI Sync & AI Engine\n(Python + SQLite + scikit-learn)"]
    Mobile["Kanso Mobile\n(React Native Expo / Mobile Web)"] <-->|REST + WebSockets| Backend
    Desktop -->|Live Page Text & OAuth PKCE| External["Gemini API & Spotify Web API"]
    Backend -->|TF-IDF RAG & Synthesis| External
```

---

## Key Features

### AI & Data Science Engine (`backend/ai_engine.py`)
* **Kanso Mind (TF-IDF + Cosine Similarity RAG):** Extracts live webpage DOM text, splits it into overlapping chunks, ranks the top relevant passages using `TfidfVectorizer` + `cosine_similarity`, and synthesizes answers via Gemini (`gemini-2.5-flash`) with an offline extractive RAG fallback.
* **Semantic History Search (`Ctrl+K`):** Indexes visited pages (excluding Private Tabs) in SQLite and ranks browsing history by semantic similarity (`ngram_range=(1, 2)`) across titles, URLs, and page content.
* **Multi-Tab Research Synthesis:** Combines extracted content from up to 5 open tabs in a workspace to generate unified comparisons and study summaries.
* **ML Tab Clustering:** Automatically groups messy open tabs into topic clusters using TF-IDF vectorization and `KMeans`.

### Cross-Device Sync & Remote Control (`backend/main.py` & `mobile/`)
* **Real-Time WebSocket Hub:** Live two-way synchronization of open tabs, workspaces, and shared items between PC and phone.
* **Two-Way Drop Zone:** Drag-and-drop files, PDFs, photos, links, and notes between desktop and mobile over local Wi-Fi.
* **Phone-to-PC Remote Deck:** Open URLs directly on your PC from your phone, switch/close tabs, scroll/reload pages, switch workspaces, and control Spotify playback.
* **Instant QR Pairing:** Built-in QR code generator for both the standalone **React Native (Expo)** app and a zero-install `/mobile` web companion.

### Spatial Liquid Glass Browser UX (`src/` & `electron/`)
* **Minimal Floating Chrome:** Auto-hide hover sidebar, floating capsule omnibox (`Ctrl+K`), magnifying bottom dock, and split-screen view (`Ctrl+\`).
* **100 Living Wallpaper Themes:** Cursor-reactive 60fps HTML5 Canvas fluid backdrops across 5 mood categories (*Aurora*, *Ocean*, *Sunset*, *Cyber*, *Minimal*), plus custom image upload, Light/Dark Liquid Glass modes, and 3 switchable font pairings.
* **Private Browsing Mode (`Ctrl+Shift+N`):** Isolated in-memory Electron session (`kanso-incognito`) that skips history recording and clears storage/cache automatically when all private tabs close.
* **Built-In Productivity:** **Kanso Notes** (`Ctrl+J`, with 1-click webpage clipping & Markdown export), **Focus Analytics & Study Timer**, **Spotify Sync Widget** (OAuth PKCE + compact web embed), and **Keyboard Shortcuts Guide** (`Ctrl+/`).

---

## Tech Stack

* **Desktop Shell:** Electron, React 18, Vite, Tailwind CSS, Lucide Icons, HTML5 Canvas
* **Backend & AI/ML:** Python 3.12, FastAPI, Uvicorn, WebSockets, SQLite, `scikit-learn`, `numpy`, `httpx`, `qrcode`
* **Mobile Companion:** React Native, Expo SDK 58, `expo-linear-gradient`, `expo-document-picker`, `expo-image-picker`, `AsyncStorage`
* **Integrations:** Google Gemini API, Spotify Web API (OAuth 2.0 PKCE)

---

## Project Structure

```text
kanso/
├── electron/
│   ├── main.cjs            # Frameless window, WebView popup routing, Spotify OAuth & private session cleanup
│   └── preload.cjs         # Secure contextBridge IPC API
├── src/
│   ├── components/         # TopBar, Sidebar, FloatingDock, LiquidCanvas, NewTabPage, KansoLogo,
│   │                       # OpeningAnimation, AICopilotDrawer, DropZoneDrawer, FocusDrawer,
│   │                       # NotesDrawer, SpotifyPlayer, CommandPalette, SettingsModal, ShortcutsModal
│   ├── data/               # 100 wallpaper presets, themes, fonts, workspaces
│   └── utils/              # Backend REST/WS client & Spotify PKCE helpers
├── backend/
│   ├── main.py             # Hardened FastAPI server, JWT Auth, WS rooms, Drop Zone, Admin API
│   ├── security.py         # bcrypt hashing, HS256 JWT validation, sliding-window rate limiter
│   ├── ai_engine.py        # Chunking, TF-IDF RAG, semantic history search, KMeans tab clustering
│   ├── database.py         # SQLAlchemy dual-mode SQLite / PostgreSQL persistence & telemetry
│   ├── mobile.html         # Authenticated mobile web companion UI
│   ├── admin.html          # Admin Analytics web console (/admin)
│   ├── Dockerfile
│   └── requirements.txt
└── mobile/                 # Standalone React Native (Expo) companion app
    ├── App.js              # Authenticated Cloud & LAN sync client
    ├── eas.json            # EAS Build profiles (APK & Play Store AAB)
    └── src/
        ├── components/GlassCard.js
        └── screens/        # RemoteScreen, TabsScreen, DropZoneScreen
```

---

## Setup & Running Locally

### 1. Desktop & Python Backend
```powershell
# Install desktop dependencies
npm install

# Set up Python virtual environment & install backend packages
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
cd ..

# Launch Python backend + Vite + Electron together
npm run dev:full
```

### 2. Mobile Companion App (Expo)
```powershell
cd mobile
npm install
npx expo start
```
Scan the Expo QR code inside **Expo Go** on your phone (ensure ports `8765` and `8081` are allowed on your local Private Wi-Fi firewall, or use `npx expo start --tunnel`).

---

## Cloud Deployment & Public Distribution

### 1. Deploy Backend to the Cloud (Render Blueprint)
1. Push this repository to GitHub.
2. Create a Blueprint on **Render** using `render.yaml` (provisions both the Docker FastAPI web service and PostgreSQL).
3. Set `KANSO_ADMIN_EMAILS` in your cloud environment variables to your email so only your account gets Admin Analytics access (`/admin` and in-app Admin Dashboard).

### 2. Build Desktop Installer (`Kanso-Setup-0.3.0.exe`)
Copy `.env.example` to `.env`, set `VITE_KANSO_API_URL` to your deployed cloud backend URL, and run:
```powershell
npm run dist
```
The Windows NSIS installer outputs to `release/Kanso-Setup-0.3.0.exe`.

### 3. Build Installable Android `.apk` (EAS Build)
```powershell
cd mobile
npx eas build -p android --profile preview
```
