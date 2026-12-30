# ChatBot Assistant (`CTC Assistant`) — C++17 Hybrid Local-RAG & Cloud AI Server

[![Live Demo](https://img.shields.io/badge/Live%20Demo-cpp--chatbot.vercel.app-0071E3?logo=vercel&logoColor=white)](https://cpp-chatbot.vercel.app)
[![CI](https://github.com/asutoshsahu-dev/cpp-chatbot/actions/workflows/ci.yml/badge.svg)](https://github.com/asutoshsahu-dev/cpp-chatbot/actions/workflows/ci.yml)
[![C++17](https://img.shields.io/badge/C%2B%2B-17-00599C)](#7-technology-stack)
[![Security](https://img.shields.io/badge/Security-Policy-green)](SECURITY.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> **Live Demo:** **[https://cpp-chatbot.vercel.app](https://cpp-chatbot.vercel.app)**  
> **Security Policy:** [SECURITY.md](SECURITY.md) · **Source Guide:** [Source/README.md](Source/README.md)

---

## 1. Project Title

**ChatBot Assistant** *(branded in the UI as **CTC Assistant — Creative Techno College**; repository & CMake name: `cpp-chatbot` / `cpp_chatbot` v`1.1.0`)*

---

## 2. Project Overview

A multithreaded **C++17 HTTP server (`cpp-httplib` + `nlohmann/json` + `libcurl`)** paired with a zero-framework **HTML5, CSS3, and Vanilla JavaScript SPA** that combines:

- **Deterministic local knowledge retrieval (RAG)** over **297 verified institutional and technical FAQs** synced with [`creativecollege.in`](https://creativecollege.in) and AICTE EoA 2026–27 (`518` total seats across 6 programs)
- **Cloud generative AI and vision inference** via the **Groq REST API** (`openai/gpt-oss-120b` for text/RAG/web/documents and `qwen/qwen3.8-27b` for image analysis/OCR)
- **Optional live web-search grounding** using DuckDuckGo HTML search with Wikipedia Search API fallback
- **Autonomous offline resilience** — works immediately with zero API key or internet connection for local FAQs and greetings
- **Hardened security, automated C++17 unit tests (`ctest`), GitHub Actions Ubuntu CI, and multi-stage Docker deployment on Vercel Container Runtime**

---

## 3. Developer Information

- **Developer / Sole Author:** **Asutosh Sahu**
- **GitHub:** [github.com/asutoshsahu-dev/cpp-chatbot](https://github.com/asutoshsahu-dev/cpp-chatbot)
- **Institution & Academic Context:** Creative Techno College, Angul (affiliated with Utkal University; PG MCA/MBA affiliated with BPUT Bhubaneswar) — BCA 2nd Semester C++ project (Roll No: `03BCA2514`, session 2025–2026)
- **Academic Project Guide:** Mr. Swastik Ranjan Sahoo, Department of Computer Application
- **Ownership Note:** Originally assigned by the college as a four-member group project; **Asutosh Sahu** independently performed the actual software design, C++17/frontend coding, integration, debugging, testing, security hardening, and deployment.

---

## 4. Problem Statement

Students, prospective applicants, and visitors at Creative Techno College frequently need quick, accurate answers about academic programs, admissions, eligibility, fees, hostels, faculty, placements, and syllabus topics alongside study assistance and document analysis. Static web portals require manual browsing across scattered pages and PDFs; basic keyword-only chatbots fail on synonyms (`cpp` vs `C++`, `where` vs `location`), follow-up questions, and file uploads; and cloud-only AI chatbots risk hallucinating institution-specific numbers, incur latency/cost on trivial greetings, and fail entirely during internet outages or API quota exhaustion.

---

## 5. Proposed Solution

ChatBot Assistant uses a **Hybrid Dual-Engine (Four-Tier) Architecture** implemented natively in C++17:

1. **Instant Keyword Rules (`keyword_rule`):** Exact normalized matches for greetings, farewells, and acknowledgments return instantly with zero network overhead.
2. **RAM-Cached Local Knowledge Retrieval (`offline_core` / `knowledge_file`):** Text normalization, stop-word filtering, 70+ canonical synonym mappings, a `0.65×` penalty for unrequested qualifier tokens, substring overlap, and answer-token overlap rank top matches from `Source/knowledge.json`.
3. **Grounded Cloud AI & Web Search (`rag_ai` / `web_grounded_ai` / `groq_ai`):** When `GROQ_API_KEY` is configured, matched campus FAQs or live DuckDuckGo/Wikipedia snippets are injected into the Groq prompt alongside up to `10` prior conversation turns.
4. **Autonomous Offline Fallback (`fallback_no_api`):** When offline or unconfigured, the server serves confident local FAQ answers (`score >= 0.35`) or a clear guidance notice with zero crashes.

---

## 6. Project Objectives

1. Build a lightweight, multithreaded C++17 REST server (`cpp-httplib`, `ThreadPool(64)`) with zero Python or Node.js runtime requirements.
2. Engineer a deterministic, synonym-aware local retrieval engine over a maintainable JSON knowledge base (`Source/knowledge.json`).
3. Integrate TLS-verified Groq Cloud LLM and Vision models plus live web-search grounding via `libcurl`.
4. Support multimodal file ingestion (`.txt`, `.docx`, and 6 image formats) and multi-turn conversation history with editing, regeneration, and export.
5. Provide password-protected faculty/admin FAQ management without recompiling C++.
6. Enforce defense-in-depth security controls, automated C++17 unit tests (`-Wall -Wextra -Werror`), CI, and reproducible local + container builds.

---

## 7. Technology Stack

| Layer | Technology | Exact Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Backend Language** | ISO C++17 | `-std=c++17` | Server, RAG engine, security filters, file I/O, unit tests |
| **HTTP Server** | `cpp-httplib` | **`v0.69.0`** (header-only) | Embedded multithreaded REST server (`ThreadPool(64)`) |
| **JSON** | `nlohmann/json` | **`v3.12.0`** (header-only) | API payloads, Groq/Wikipedia responses, JSON persistence |
| **HTTP Client / TLS** | `libcurl` (OpenSSL) | System package | HTTPS calls (`SSL_VERIFYPEER=1`, `SSL_VERIFYHOST=2`, HTTPS-only) |
| **DOCX Extraction** | PowerShell `.NET ZipFile` / `libzip` | Win built-in / Linux `-DENABLE_LIBZIP` | Extracts `word/document.xml` (`50 MiB` cap, XXE disabled) |
| **Cloud AI (Text / Vision)** | Groq REST API | `openai/gpt-oss-120b` & `qwen/qwen3.8-27b` | Chat, RAG, web grounding, document Q&A, image OCR/vision |
| **Web Grounding** | DuckDuckGo HTML + Wikipedia API | Live HTTPS | Real-time web snippet fallback (up to 4 snippets, 6s timeout) |
| **Frontend** | HTML5, CSS3, Vanilla JS | ES6+ (`"use strict"`) | Zero-framework SPA, native `<dialog>`, Apple-inspired light/dark UI |
| **Client Libraries** | Marked, Highlight.js, DOMPurify | **`v18.1.3`**, **`v11.12.0`**, **`v3.4.17`** | 100% locally vendored in `Source/vendor/` (zero CDN leaks) |
| **Build, Test & CI** | CMake, CTest, MSYS2 UCRT64, GCC, GitHub Actions | CMake `>= 3.16` | Cross-platform builds & 6 strict unit test suites |
| **Container / Hosting** | Docker + Vercel Container Runtime | `debian:bookworm-slim` | Multi-stage build ([Dockerfile.vercel](Dockerfile.vercel)) |

---

## 8. Features and Functionality

| Category | Feature | Status | Details |
| :--- | :--- | :--- | :--- |
| **Core** | Greeting, Thanks & Goodbye Detection | Implemented | Exact normalized dispatch in `keywordResponse()` (`Instant Answer`) |
| **Core** | Local FAQ / RAG Retrieval | Implemented | Synonym-aware, qualifier-penalized matching across 297 FAQs |
| **Core** | 3 Execution Runtime Modes | Implemented | **Hybrid Engine** (`auto`), **Offline Core** (`offline`), **Web Search AI** (`web`) |
| **Core** | Groq AI + Web Grounding | Implemented | `openai/gpt-oss-120b` + 10-turn context + DuckDuckGo/Wikipedia fallback |
| **Core** | Autonomous Offline Fallback | Implemented | Works with zero API key or internet (`score >= 0.35` or notice) |
| **Core** | Multimodal File Analysis | Partially Implemented | `.txt`, `.docx`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.bmp` *(CMake Linux omits `libzip`; requires `GROQ_API_KEY` even for `.txt` preview)* |
| **Core** | Response Regeneration (`/api/refresh`) | Partially Implemented | Works from 50-entry RAM cache *(loses history in `STATELESS_MODE=1` and falls back to bare `askGroq()` on cache miss)* |
| **User** | Conversation History & Preview | Implemented | Grouped (Today/Yesterday/Previous), searchable, reloadable, deletable |
| **User** | Inline Prompt Editing | Implemented | Edits non-file prompts, truncates branch, rolls back DOM on failure |
| **User** | Client-Side TXT Export | Implemented | Export selected threads via checklist dialog to `.txt` |
| **User** | Campus FAQ Directory | Implemented | Searchable, 10-per-page paginated view of all 297 verified FAQs |
| **User** | Markdown, Highlighting & Citations | Implemented | `marked` + `DOMPurify` + `hljs` + matched-topic & web-source pills |
| **User** | Dark Mode, Copy & Shortcuts | Implemented | Theme syncs across tabs; `/` focuses input; `Ctrl+Shift+A` opens admin |
| **Admin** | Admin Login / Logout | Implemented | Timing-safe check, 128-bit 24h token (`X-Admin-Token`), 5-fail/15m lockout |
| **Admin** | Live FAQ CRUD (Add/Update/Delete) | Implemented | Atomic writes to `knowledge.json` (`403` read-only in stateless cloud demo) |
| **Admin** | Server History Clear / Delete | Implemented | Requires `X-Admin-Token` (no-op in stateless cloud demo) |
| **Admin** | Raw JSON Export API | Backend-Only | `GET /api/history/export` requires `X-Admin-Token` (no UI button wired) |
| **Security** | CSP, CSRF, Host Guard, Rate Limits | Implemented | `script-src 'self'`, `TRACE` blocked, 60 req/min/IP, `gsk_` redaction, XXE off |

---

## 9. System Architecture

```mermaid
flowchart LR
    UI["Web SPA (Vanilla JS, Marked, Highlight.js, DOMPurify)"]
    Pre["Pre-Routing Security Filter (Host, Origin/Referer CSRF, CSP, TRACE Block)"]
    Rate["Rate Limiter (60 req/min, 5-fail/15m) & Admin Auth (timingSafeCompare)"]
    Core["chatbot_core.hpp (Normalize, Synonyms, Score, Base64, Sanitize, Atomic I/O)"]
    KB[("knowledge.json (297 FAQs) + RAM Cache")]
    Hist[("chat_history.json (Local) / Browser History (Stateless)")]
    Ext["libcurl HTTPS Client (Groq LLM / Vision + DuckDuckGo / Wikipedia)"]

    UI -->|"HTTP JSON"| Pre --> Rate
    Rate -->|"/api/chat & /api/knowledge"| Core
    Core --> KB
    Rate --> Hist
    Core -->|"GROQ_API_KEY set"| Ext
```

```mermaid
sequenceDiagram
    participant Client as Browser SPA
    participant Guard as Pre-Routing & Rate Limit
    participant RAG as Local Retriever (RAM Cache)
    participant AI as Groq Cloud (libcurl)
    participant Web as DuckDuckGo + Wikipedia
    participant Disk as Atomic Storage (.tmp swap)

    Client->>Guard: POST /api/chat (message, mode, history?)
    Guard->>Guard: Host, Origin/CSRF, CSP & 60 req/min quota
    alt Instant keyword rule (hi / bye / thanks)
        Guard-->>Client: keyword_rule response
    else mode == "offline"
        Guard->>RAG: retrieveRelevantKnowledge(topK=4, minScore=0.25)
        RAG-->>Client: offline_core FAQ (>= 0.35) or offline notice
    else mode == "auto" or "web"
        opt mode != "web"
            Guard->>RAG: retrieveRelevantKnowledge(topK=4, minScore=0.30)
        end
        alt GROQ_API_KEY set & RAG chunks found
            RAG->>AI: askGroqRAGWithConversation(chunks, history)
            AI-->>Client: rag_ai (falls back to knowledge_file if score >= 0.35)
        else GROQ_API_KEY set
            Guard->>Web: fetchWebSearchResults(limit=4)
            Web-->>AI: web_grounded_ai (or standard groq_ai if empty)
            AI-->>Client: Grounded LLM response
        else No API key / offline fallback
            RAG-->>Client: knowledge_file (>= 0.35) or fallback_no_api
        end
    end
    opt STATELESS_MODE == false
        Guard->>Disk: atomicWriteFile (MoveFileExA / std::rename)
    end
```

### Key Engineering Trade-Offs

- **`httplib::ThreadPool(64)`:** Prevents blocking outbound `libcurl` calls (up to 60s) from starving local UI/FAQ reads.
- **Qualifier-token penalty (`0.65×`):** Stops specialized FAQs (`"bca fee"`) from outranking broad queries (`"what is bca"`) without adding a vector database.
- **Pure core extraction (`Source/chatbot_core.hpp`):** Lets `tests/test_chatbot.cpp` verify production logic under `-Wall -Wextra -Werror` with zero HTTP server mocking.
- **Atomic `.tmp` swaps:** Prevents half-written JSON files on crashes or power loss.
- **Dual stateful / stateless modes:** Persistent local transcripts on desktop vs. browser-local privacy and read-only FAQs on Vercel.

---

## 10. Project Workflow

### Standard User Workflow
1. Start the server from inside `Source/` and open `http://127.0.0.1:8080` (or visit the live cloud URL).
2. Click **Enter Campus Assistant** on the welcome screen (no end-user registration/login required).
3. Choose an execution mode (**Hybrid Engine**, **Offline Core**, or **Web Search AI**), ask a question, or attach a `.txt`, `.docx`, or image file.
4. Review Markdown/code-highlighted answers with transparent source badges and citations; edit prompts, regenerate replies, copy text, browse/search/reload **Conversation History**, export selected chats as `.txt`, or search **Campus FAQs**.

### Administrator Workflow (Faculty & Staff Portal)
1. Open the **Faculty & Staff Portal** button or press `Ctrl+Shift+A`.
2. Authenticate via `POST /api/admin/login` using `ADMIN_PASSWORD` (or the random 128-bit password printed on startup if blank/`admin`).
3. Add, update, or delete FAQs live in **Campus FAQs** (local mode only; returns `HTTP 403` in `STATELESS_MODE=1`), or delete/clear server-saved chat history.
4. Click **Lock Admin** to invalidate the 24-hour session token via `POST /api/admin/logout`.

---

## 11. Database / Persistence Structure

No relational or NoSQL DBMS is used. The application uses flat JSON files with mutex-guarded RAM caches and atomic `.tmp` replacement, plus browser storage:

| Store | Location | Schema / Keys | Notes |
| :--- | :--- | :--- | :--- |
| `Source/knowledge.json` | Disk + RAM cache | `[{ "question": string, "answer": string }]` | **297 entries** (0 empty, 0 duplicates); `category` computed dynamically (`CTC`: 126, `General`: 90, `Technology`: 59, `Chatbot Basics`: 10, `AI & APIs`: 7, `File Handling`: 5) |
| `Source/chat_history.json` | Disk + RAM cache | `[{ "id", "conversationId", "date", "question", "answer", "source" }]` | Gitignored; local stateful mode only; corrupt files are preserved rather than overwritten |
| `localStorage` | Browser | `chatData`, `chatHistory` (max 20), `activeConversationId`, `chatbotSettings` | Snapshots & dark-mode preference |
| `sessionStorage` | Browser tab | `chatbotAdminToken` | Cleared when tab closes or admin locks out |
| In-memory maps | Server RAM | `activeSessions` (max 100), `refreshContexts` (max 50 FIFO), `loginAttempts`, `apiRateLimits` | Cleared on server restart |

---

## 12. Folder Structure

```text
cpp-chatbot/
├── .github/workflows/ci.yml           # Ubuntu CMake + CTest + strict -Werror syntax CI
├── .gitignore / .dockerignore         # Excludes secrets, binaries, DLLs, local docs & build output
├── CMakeLists.txt                     # Cross-platform build for server & unit tests
├── Dockerfile.vercel                  # Multi-stage Debian Bookworm container build (+ libzip + tests)
├── assets/screenshots/                # Verified live UI captures embedded in this README
├── Source/                            # <-- REQUIRED runtime working directory
│   ├── .env.example                   # Template for GROQ_API_KEY, ADMIN_PASSWORD, PORT
│   ├── .gitignore                     # Ignores chat_history.json, .env*, *.dll, *.tmp, *.bak
│   ├── chatbot_core.hpp               # Pure C++17 RAG, base64, sanitize & atomic I/O (645 lines)
│   ├── chatbot.cpp                    # Multithreaded HTTP server, 19 routes, Groq & DOCX (4,228 lines)
│   ├── httplib.h / json.hpp           # Vendored cpp-httplib v0.69.0 & nlohmann/json v3.12.0
│   ├── index.html / style.css / script.js
│   ├── vendor/                        # Locally bundled Marked, Highlight.js & DOMPurify
│   ├── knowledge.json                 # 297 verified campus & CS FAQs (1,190 lines)
│   ├── build_updated.bat / run_updated.bat
│   └── README.md
├── tests/test_chatbot.cpp             # 6 standalone C++17 unit test suites (157 lines)
├── SECURITY.md                        # Threat model, headers, rate limits & secret hygiene
├── LICENSE                            # MIT License (Copyright 2026 Asutosh Sahu)
└── README.md                          # This file
```

---

## 13. Installation Instructions

- **Windows 10/11 (MSYS2 UCRT64):**
  1. Install [MSYS2](https://www.msys2.org/) at `C:\msys64`.
  2. Open **MSYS2 UCRT64** and run:
     ```bash
     pacman -S --needed mingw-w64-ucrt-x86_64-gcc mingw-w64-ucrt-x86_64-curl mingw-w64-ucrt-x86_64-cmake
     ```
- **Linux (Ubuntu / Debian):**
  ```bash
  sudo apt-get update
  sudo apt-get install -y cmake g++ libcurl4-openssl-dev libzip-dev
  ```
- **macOS *(untested community target)*:** Install `cmake`, `curl`, and `libzip` via Homebrew and follow the CMake or manual `g++` steps.

Clone the repository (or extract the project ZIP):
```bash
git clone https://github.com/asutoshsahu-dev/cpp-chatbot.git
cd cpp-chatbot
```

---

## 14. Environment Configuration

Copy `Source/.env.example` to `Source/.env` (optional — offline FAQ mode works without any `.env` file). `Source/.env` parses **only** `GROQ_API_KEY`, `ADMIN_PASSWORD`, and `PORT`; all other variables are read from OS process environment variables.

| Variable | Read From | Local Default | Cloud (`VERCEL=1`) | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `GROQ_API_KEY` | `.env` or env | `""` (offline) | Secret | Enables Groq LLM, Vision & web-grounded AI |
| `ADMIN_PASSWORD` | `.env` or env | Random 128-bit hex* | Secret | Admin portal password (*auto-generated if blank/`admin`) |
| `CHATBOT_ADMIN_PASSWORD` | OS env only | *(unset)* | *(unset)* | Legacy fallback if `ADMIN_PASSWORD` unset/`admin` |
| `PORT` | `.env` or env | `8080` | `80` | TCP port (`1`–`65535`) |
| `BIND_HOST` | OS env only | `127.0.0.1` | `0.0.0.0` | Listen address (keep loopback locally) |
| `TRUST_PROXY` | OS env only | `false` | `true` | Trusts reverse-proxy forwarded IP/Host headers |
| `STATELESS_MODE` | OS env only | `false` | `true` | Disables history disk writes; read-only FAQs (`403`) |
| `MAX_UPLOAD_BYTES` | OS env only | `15728640` (`15 MiB`) | `3145728` (`3 MiB`) | Decoded upload limit (`1024`–`15728640`) |
| `ALLOWED_HOSTS` | OS env only | *(empty)* | Auto-adds Vercel URLs | Comma-separated extra allowed Host/Origin values |
| `VERCEL` | OS env only | *(unset)* | `1` | Switches bind/proxy/stateless/upload to cloud defaults |

---

## 15. How to Run Locally

> **Working-Directory Rule:** Always launch the compiled server **from inside `Source/`** so it finds `index.html`, `style.css`, `script.js`, `./vendor`, `knowledge.json`, `chat_history.json`, and `.env`.

### Option A — Windows One-Click (`build_updated.bat` + `run_updated.bat`)
```cmd
cd Source
build_updated.bat
run_updated.bat
```
Opens **`http://127.0.0.1:8080`** automatically. Press `Ctrl+C` to stop.

### Option B — Cross-Platform CMake & Unit Tests
```bash
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --parallel
ctest --test-dir build --output-on-failure

# Start from inside Source/
cd Source && ../build/chatbot_server      # Linux / macOS
# Windows CMD: cd Source && ..\build\chatbot_server.exe
```
*(Note: `CMakeLists.txt` does not link `libzip` on Linux; use Option C or D for Linux `.docx` reading.)*

### Option C — Linux Manual `g++` (With `libzip` DOCX & Strict Tests)
```bash
mkdir -p build
g++ -std=c++17 -O2 -Wall -Wextra -Werror -ISource tests/test_chatbot.cpp -o build/chatbot_tests
./build/chatbot_tests
g++ -std=c++17 -O2 -Wall -Wextra -Werror -D_FORTIFY_SOURCE=2 -fstack-protector-strong \
    -DENABLE_LIBZIP -ISource Source/chatbot.cpp -o build/chatbot_server -lcurl -lzip -lpthread
cd Source && ../build/chatbot_server
```

### Option D — Docker (`Dockerfile.vercel`)
```bash
docker build -f Dockerfile.vercel -t cpp-chatbot .
docker run --rm -p 8080:80 \
  -e GROQ_API_KEY="your_groq_api_key_here" \
  -e ADMIN_PASSWORD="your_secure_password_here" \
  cpp-chatbot
```

### Deploy or Redeploy on Vercel (Container Runtime)
1. Install & sign in: `npm install -g vercel` then `vercel login`.
2. Link repo (`Framework Preset`: **Container**): `vercel link`.
3. Add secrets for `Production` / `Preview`: `vercel env add GROQ_API_KEY production` and `vercel env add ADMIN_PASSWORD production` (`Dockerfile.vercel` already sets `PORT=80`, `BIND_HOST=0.0.0.0`, `TRUST_PROXY=1`, `STATELESS_MODE=1`, `MAX_UPLOAD_BYTES=3145728`).
4. Deploy: `vercel deploy --prod`.
5. Verify `/api/rag/status` (`"stateless_mode": true`) and `/api/knowledge` (`297` FAQs).

### What Is Not Backed Up in Git (Recreate Locally)
- `Source/.env` (`GROQ_API_KEY`, `ADMIN_PASSWORD`, optional `PORT`) — copy from `Source/.env.example`
- `Source/chat_history.json` (auto-created locally when `STATELESS_MODE=false`)
- Compiled binaries (`Source/chatbot_updated.exe`, `build/`, `*.dll`, `*.tmp`, `*.bak`)
- `.vercel/`, `.env.local`, and local untracked folders (`Docs/`, `Notice/`)
- For a clean secret-free ZIP to share: `git archive --format=zip -o ChatBot_Release.zip HEAD`

### Quick Troubleshooting
- **`index.html was not found` / `.env` ignored:** Run the executable from inside `Source/`.
- **`Cannot bind to 127.0.0.1:8080`:** Port is busy; set `PORT=8081` in `Source/.env`.
- **`DOCX reading... requires Windows or libzip`:** Use Option C or D on Linux.
- **Admin login fails:** Check stdout for the auto-generated 128-bit password, or set `ADMIN_PASSWORD` in `Source/.env`.
- **`403 Invalid or missing Host header`:** Open `http://127.0.0.1:8080` locally, or set `ALLOWED_HOSTS` / `TRUST_PROXY=1`.
- **`403` editing FAQs on Vercel/Docker:** Expected read-only stateless cloud demo behavior (`STATELESS_MODE=1`).

### REST API Specification (All 19 Routes)
| Method | Endpoint | Access / Limit | Purpose |
| :--- | :--- | :--- | :--- |
| `MOUNT` | `/vendor/*` | Public | Serve locally vendored Marked, Highlight.js & DOMPurify |
| `GET` | `/`, `/style.css`, `/script.js` | Public | Serve SPA frontend assets (`3` routes) |
| `GET` | `/api/rag/status` | Public | Report engine architecture, active model, `stateless_mode`, `max_upload_bytes` |
| `POST` | `/api/chat` | `60 req/min/IP` | Hybrid chat (`mode`: `auto` \| `offline` \| `web`; accepts `history[]` & `edited_entry_id`) |
| `POST` | `/api/refresh` | `60 req/min/IP` | Regenerate reply from 50-entry RAM context |
| `POST` | `/api/file-read` | `60 req/min/IP` | Analyze `TXT`, `DOCX`, `PNG`, `JPG`, `JPEG`, `WEBP`, `GIF`, `BMP` (`<=15 MiB` local, `<=3 MiB` cloud) |
| `GET` | `/api/history` | Public (local) | List sessions (`[]` in stateless mode) |
| `GET` | `/api/history/export` | `X-Admin-Token` | Download raw `chat_history.json` *(backend-only; no UI button wired)* |
| `POST` | `/api/history/clear` | `X-Admin-Token` | Clear server chat history atomically |
| `POST` | `/api/history/delete` | `X-Admin-Token` | Delete a specific `conversation_id` atomically |
| `GET` | `/api/knowledge` | Public | List all `297` FAQs with computed category |
| `GET` | `/api/knowledge/match?q=...` | Public | Direct local FAQ match (`minScore = 0.52`, *backend-only; no UI call*) |
| `POST` | `/api/knowledge/add` | `X-Admin-Token` | Add FAQ atomically (`403` in stateless mode) |
| `POST` | `/api/knowledge/update` | `X-Admin-Token` | Update FAQ atomically (`403` in stateless mode) |
| `POST` | `/api/knowledge/delete` | `X-Admin-Token` | Delete FAQ atomically (`403` in stateless mode) |
| `POST` | `/api/admin/login` | `5 fails / 15 min` | Verify password (`timingSafeCompare`) & issue 24h `X-Admin-Token` |
| `POST` | `/api/admin/logout` | Optional token | Invalidate active admin token |

---

## 16. Screenshots

All screenshots below were captured live on **30 December 2026** from **[https://cpp-chatbot.vercel.app](https://cpp-chatbot.vercel.app)** (`1280×800` desktop viewport).

| Welcome Screen | Main Chat Workspace |
| :---: | :---: |
| ![Welcome Screen](assets/screenshots/welcome.png) | ![Main Chat Workspace](assets/screenshots/chat-home.png) |

| Hybrid Engine (`Campus FAQs + AI`) | Campus FAQs Directory (`297` Entries) |
| :---: | :---: |
| ![Hybrid RAG Response](assets/screenshots/hybrid-rag-chat.png) | ![Campus FAQs Directory](assets/screenshots/campus-faqs.png) |

| Conversation History Preview | Offline Core & Goodbye Detection |
| :---: | :---: |
| ![Conversation History](assets/screenshots/conversation-history.png) | ![Offline Core & Goodbye](assets/screenshots/offline-core-goodbye.png) |

| Dark Mode & Unknown-Question Offline Fallback |
| :---: |
| ![Dark Mode Fallback](assets/screenshots/dark-mode-fallback.png) |

---

## 17. Future Scope

*(Planned enhancements — not currently implemented.)*

- Migrate flat JSON persistence to **SQLite** (local) or **PostgreSQL / Redis + Blob storage** (cloud).
- Add **SSE token streaming**, **PDF / `.xlsx` parsing**, **voice STT/TTS**, **Odia & Hindi localization**, **end-user accounts**, and optional **`llama.cpp` / vector embeddings**.
- Add `libzip` detection to `CMakeLists.txt`, return HTTP `502`/`503` on non-edit Groq failures, pass client `history[]` to `/api/refresh` in stateless mode, and add a UI trigger for `GET /api/history/export` (plus `/api/admin/status` check on reload).
- Harden security items listed in [SECURITY.md](SECURITY.md) (auth-gate local `/api/history`, LRU rate-limit eviction, XML delimiter escaping, image magic-byte checks, streamed 50 MiB Windows DOCX limit, hashed admin password).
- Split monolithic `Source/chatbot.cpp` and `Source/script.js` into smaller modules and add Playwright E2E tests.

---

## 18. Limitations

- **Cloud Demo Constraints (Vercel):** Runs `STATELESS_MODE=1` (browser-local history only, read-only FAQs, `3 MiB` upload cap, ephemeral RAM sessions/refresh cache).
- **CMake Linux `.docx` Gap:** `CMakeLists.txt` builds without `-DENABLE_LIBZIP`; `.docx` parsing covers `word/document.xml` paragraphs only (skips tables/headers/footers).
- **API & UI Minor Gaps:** Non-edit Groq failures return HTTP `200 ok: true` (`source: "api_error"`); `GET /api/history` is unauthenticated in local stateful mode; `GET /api/history/export` and `GET /api/knowledge/match` are backend-only without UI buttons; `Source/index.html` displays `cpp-httplib v0.67.0` (actual vendored header: `v0.69.0`); DuckDuckGo HTML scraping can be sensitive to markup or anti-bot changes.
- **No Automated Cloud E2E Suite:** CI tests core C++17 logic and strict compilation offline without calling live Groq endpoints.

---

## 19. Developer and Authorship Information

- **Author & Sole Developer:** **Asutosh Sahu**
- **Academic Context:** Developed as a BCA 2nd Semester C++ project at Creative Techno College, Angul (Utkal University), guided by Mr. Swastik Ranjan Sahoo. While formally assigned by the college as a four-member group project, **Asutosh Sahu** independently handled the actual design, implementation, debugging, testing, security hardening, and deployment.
- **GitHub Metadata Suggestion:**
  - *Description:* `C++17 hybrid local-RAG & cloud AI chatbot server (cpp-httplib, libcurl, Groq AI, live web grounding, DOCX/vision analysis, 297 Campus FAQs) with zero-framework SPA, unit tests & Docker/Vercel deploy.`
  - *Topics:* `cpp17`, `chatbot`, `rag`, `cpp-httplib`, `nlohmann-json`, `libcurl`, `groq-api`, `vanilla-js`, `docker`, `vercel`, `offline-first`

---

## 20. License Information

This project is licensed under the **[MIT License](LICENSE)** — Copyright (c) 2026 **Asutosh Sahu**.

### Third-Party Open-Source Attribution
All third-party license headers remain preserved verbatim inside the vendored files:

| Library | File | License / Copyright |
| :--- | :--- | :--- |
| `cpp-httplib v0.69.0` | `Source/httplib.h` | MIT License — Copyright (c) 2026 Yuji Hirose |
| `nlohmann/json v3.12.0` | `Source/json.hpp` | MIT License — Copyright (c) 2013–2025 Niels Lohmann |
| `marked v18.1.3` | `Source/vendor/marked.min.js` | MIT License — Copyright (c) 2018–2026 MarkedJS |
| `DOMPurify v3.4.17` | `Source/vendor/purify.min.js` | Apache-2.0 OR MPL-2.0 — Cure53 & contributors |
| `Highlight.js v11.12.0` | `Source/vendor/highlight.min.js` & `github-dark.min.css` | Highlight.js license header preserved inside vendored file |
