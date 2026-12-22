# ChatBot Assistant — C++17 Hybrid Local-RAG & Cloud AI Server

[![Live Demo](https://img.shields.io/badge/Live%20Demo-cpp--chatbot.vercel.app-0071E3?logo=vercel&logoColor=white)](https://cpp-chatbot.vercel.app)
[![CI](https://github.com/asutoshsahu-dev/cpp-chatbot/actions/workflows/ci.yml/badge.svg)](https://github.com/asutoshsahu-dev/cpp-chatbot/actions/workflows/ci.yml)
[![C++17](https://img.shields.io/badge/C%2B%2B-17-00599C)](#technology-stack)
[![Security](https://img.shields.io/badge/Security-Threat%20Model-green)](SECURITY.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> **Try It Live:** **[https://cpp-chatbot.vercel.app](https://cpp-chatbot.vercel.app)**  
> Deployed on **Vercel Container Runtime** (`Dockerfile.vercel`) running the real C++17 server on Linux with stateless browser-local chat privacy, Groq AI, Linux `libzip` `.docx` extraction, and **297 verified Campus FAQs** synced with [`creativecollege.in`](https://creativecollege.in/) and AICTE EoA 2026–27 (read-only demo, 3 MB upload limit on cloud).

A multithreaded **C++17 HTTP server (`cpp-httplib` + `libcurl` + `nlohmann/json`)** created by **Asutosh Sahu**, paired with a zero-framework SPA web frontend combining **fast deterministic local knowledge retrieval**, **Groq Cloud LLM/Vision inference**, **hardened security middleware**, and **offline-resilient document/conversation persistence**.

---

## Table of Contents

1. [Rebuild From Scratch (Beginner Quick Start)](#rebuild-from-scratch-beginner-quick-start)
2. [Environment Variables & Defaults](#environment-variables--defaults)
3. [Deploy or Redeploy on Vercel](#deploy-or-redeploy-on-vercel)
4. [What Is Not Backed Up in Git](#what-is-not-backed-up-in-git)
5. [System Architecture & Request Flow](#system-architecture--request-flow)
6. [Engineering Trade-offs & Design Decisions](#engineering-trade-offs--design-decisions)
7. [Repository Map](#repository-map)
8. [Technology Stack](#technology-stack)
9. [REST API Specification](#rest-api-specification)
10. [Troubleshooting](#troubleshooting)
11. [Known Limitations & Roadmap](#known-limitations--roadmap)
12. [Live Links & Author](#live-links--author)
13. [Security & License](#security--license)

---

## Rebuild From Scratch (Beginner Quick Start)

If you lost all local files or are setting this project up on a brand-new computer, follow these exact steps.

### Step 1: Clone the Repository

```bash
git clone https://github.com/asutoshsahu-dev/cpp-chatbot.git
cd cpp-chatbot
```

> **Note:** GitHub previously served this repo at `asutoshsahuofficial-png/cpp-chatbot`, which redirects to `asutoshsahu-dev/cpp-chatbot`.

### Step 2: Install Prerequisites

Choose your operating system:

- **Windows 10/11 (Recommended: MSYS2 UCRT64)**
  1. Download and install MSYS2 from [https://www.msys2.org/](https://www.msys2.org/) into the default path `C:\msys64`.
  2. Open **MSYS2 UCRT64** from the Start Menu and run:
     ```bash
     pacman -S --needed mingw-w64-ucrt-x86_64-gcc mingw-w64-ucrt-x86_64-curl mingw-w64-ucrt-x86_64-cmake
     ```
  3. Windows `.docx` reading uses built-in PowerShell (no extra library needed).

- **Linux (Ubuntu / Debian)**
  ```bash
  sudo apt-get update
  sudo apt-get install -y cmake g++ libcurl4-openssl-dev libzip-dev
  ```

- **macOS** *(community/untested target)*: install `cmake`, `curl`, and `libzip` (e.g., via Homebrew) and follow the Linux CMake or manual `g++` steps.

### Step 3: Create `Source/.env` (Optional for Offline FAQ Mode)

The chatbot runs **immediately without any API key** for all 297 local Campus FAQs. To enable Groq Cloud AI, vision, and live web-grounded answers, get a free API key from [https://console.groq.com/](https://console.groq.com/).

**Windows (CMD):**
```cmd
copy Source\.env.example Source\.env
```

**Linux / macOS:**
```bash
cp Source/.env.example Source/.env
```

Edit `Source/.env` and fill in your values (never commit this file — it is gitignored):

```env
GROQ_API_KEY=your_groq_api_key_here
ADMIN_PASSWORD=your_secure_password_here
PORT=8080
```

- `GROQ_API_KEY` is optional; leave it blank or remove the line to stay offline-only.
- If `ADMIN_PASSWORD` is left blank or set to `admin`, the server automatically generates a random 128-bit password and prints it in the terminal on startup.
- `PORT` is optional and defaults to `8080`.

### Step 4: Build, Test & Run

> **Important Working-Directory Rule:** `chatbot_server` loads `index.html`, `style.css`, `script.js`, `knowledge.json`, `chat_history.json`, `./vendor`, and `.env` from the **current working directory**. Always start the binary **from inside `Source/`**, or the UI will return `index.html was not found` and `.env` will not be loaded.

#### Option A: Windows One-Click (`build_updated.bat` + `run_updated.bat`)

From the repo root (`cpp-chatbot`):

```cmd
cd Source
build_updated.bat
run_updated.bat
```

- `build_updated.bat` expects MSYS2 UCRT64 at `C:\msys64\ucrt64\bin`, compiles `Source\chatbot_updated.exe` (gitignored), and statically links `libgcc`/`libstdc++` (runtime `libcurl` DLLs are loaded via `C:\msys64\ucrt64\bin` added by `run_updated.bat`).
- `run_updated.bat` checks required frontend files, auto-opens **`http://127.0.0.1:8080`**, and starts the server in the foreground. Press `Ctrl+C` to stop.

#### Option B: Cross-Platform CMake Build & Unit Tests (Linux / MSYS2 / macOS)

From the repo root (`cpp-chatbot`):

```bash
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --parallel
ctest --test-dir build --output-on-failure
```

Start the server **from inside `Source/`**:

```bash
# Linux / macOS
cd Source && ../build/chatbot_server
```

```cmd
:: Windows CMD
cd Source && ..\build\chatbot_server.exe
```

Open **`http://127.0.0.1:8080`** in your browser.

> **Linux `.docx` Note:** `CMakeLists.txt` does **not** link `libzip` or pass `-DENABLE_LIBZIP`. If you need `.docx` extraction on Linux, use **Option C** or **Option D** below.

#### Option C: Linux Manual `g++` Build (With `.docx` Support & Strict Tests)

This mirrors the exact build in `Dockerfile.vercel` and CI:

```bash
mkdir -p build

# 1. Run zero-dependency C++17 unit tests with strict warnings as errors
g++ -std=c++17 -O2 -Wall -Wextra -Werror -ISource tests/test_chatbot.cpp -o build/chatbot_tests
./build/chatbot_tests

# 2. Build the server with Linux libzip DOCX support (outputs into gitignored build/)
g++ -std=c++17 -O2 -Wall -Wextra -Werror -D_FORTIFY_SOURCE=2 -fstack-protector-strong \
    -DENABLE_LIBZIP -ISource Source/chatbot.cpp -o build/chatbot_server \
    -lcurl -lzip -lpthread

# 3. Run from inside Source/
cd Source && ../build/chatbot_server
```

#### Option D: Run Locally With Docker (`Dockerfile.vercel`)

Runs the exact same Linux container image used in production (stateless mode, read-only FAQs, 3 MB upload cap, `.docx` support enabled, unit tests executed during image build):

```bash
docker build -f Dockerfile.vercel -t cpp-chatbot .
docker run --rm -p 8080:80 \
  -e GROQ_API_KEY="your_groq_api_key_here" \
  -e ADMIN_PASSWORD="your_secure_password_here" \
  cpp-chatbot
```

Open **`http://127.0.0.1:8080`** in your browser. Omit `-e GROQ_API_KEY=...` to test offline mode.

---

## Environment Variables & Defaults

`Source/.env` (read from the working directory) parses **only** `GROQ_API_KEY`, `ADMIN_PASSWORD`, and `PORT`. All other variables below are read from **OS process environment variables**.

| Variable | Read From | Local Default | Cloud Default (`VERCEL=1`) | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `GROQ_API_KEY` | `Source/.env` or env | `""` (empty) | Secret env var | Enables Groq Cloud AI (`openai/gpt-oss-120b`), Vision (`qwen/qwen3.8-27b`), and web-grounded AI. If omitted, local FAQs still work offline. |
| `ADMIN_PASSWORD` | `Source/.env` or env | Random 128-bit hex (if blank or `admin`) | Secret env var | Password for `/api/admin/login` (FAQ/history management). Printed to terminal if auto-generated. |
| `CHATBOT_ADMIN_PASSWORD` | Process env only | *(unset)* | *(unset)* | Legacy fallback if `ADMIN_PASSWORD` is unset or `admin`. |
| `PORT` | `Source/.env` or env | `8080` | `80` (`Dockerfile.vercel`) | TCP port to bind (`1`–`65535`). |
| `BIND_HOST` | Process env only | `127.0.0.1` | `0.0.0.0` | Bind address. Keep `127.0.0.1` for local desktop use. |
| `TRUST_PROXY` | Process env only | `false` | `true` | Trusts `X-Forwarded-For` / `X-Forwarded-Host` and proxy-routed `Host` headers (enable only behind a reverse proxy like Vercel). |
| `STATELESS_MODE` | Process env only | `false` | `true` | Disables writing `chat_history.json` to disk, keeps history in browser payloads, and makes Campus FAQs read-only (`403` on add/update/delete). |
| `MAX_UPLOAD_BYTES` | Process env only | `15728640` (15 MiB) | `3145728` (3 MiB) | Max base64-decoded upload limit (valid range: `1024`–`15728640`). |
| `ALLOWED_HOSTS` | Process env only | *(empty)* | Auto-adds `VERCEL_URL`, `VERCEL_BRANCH_URL`, `VERCEL_PROJECT_PRODUCTION_URL` | Comma-separated extra hostnames allowed by Host/Origin checks (loopback hosts `localhost`, `127.0.0.1`, `[::1]` are always allowed). |
| `VERCEL` | Process env only | *(unset)* | `1` (set by Vercel) | Switches `BIND_HOST`, `TRUST_PROXY`, `STATELESS_MODE`, and `MAX_UPLOAD_BYTES` to cloud defaults (can still be overridden individually). |

---

## Deploy or Redeploy on Vercel

The production site runs on **Vercel Container Runtime** using [`Dockerfile.vercel`](Dockerfile.vercel) and [`.dockerignore`](.dockerignore).

1. **Install and sign in to Vercel CLI:**
   ```bash
   npm install -g vercel
   vercel login
   ```
2. **Link the repo (Framework Preset: `Container`):**
   ```bash
   vercel link
   ```
   When creating a new project from scratch, make sure the project's **Framework Preset** is set to **Container** so Vercel builds `Dockerfile.vercel` at the repo root (`.dockerignore` keeps `.env`, `.git`, binaries, and local docs out of the build context).
3. **Add Secret environment variables** (in the Vercel Dashboard or CLI) for `Production` and `Preview`:
   ```bash
   vercel env add GROQ_API_KEY production
   vercel env add ADMIN_PASSWORD production
   ```
   (`Dockerfile.vercel` already sets `PORT=80`, `BIND_HOST=0.0.0.0`, `TRUST_PROXY=1`, `STATELESS_MODE=1`, and `MAX_UPLOAD_BYTES=3145728`.)
4. **Deploy to production:**
   ```bash
   vercel deploy --prod
   ```
   During the build, Docker compiles and runs `./chatbot_tests` and builds `chatbot_server` with `-Wall -Wextra -Werror -DENABLE_LIBZIP`.
5. **Quick post-deploy sanity check:**
   - Open your assigned URL (currently [https://cpp-chatbot.vercel.app](https://cpp-chatbot.vercel.app)).
   - Visit `/api/rag/status` and confirm `"stateless_mode": true` and `"max_upload_bytes": 3145728`.
   - Visit `/api/knowledge` and confirm all `297` FAQs are loaded.
6. *(Optional)* Run `vercel git connect` to trigger automatic deployments on every push to `main`.

---

## What Is Not Backed Up in Git

If you lose your machine, these local-only files are intentionally excluded from Git (by `.gitignore` and `Source/.gitignore`) and must be recreated or restored from your own backup:

- `Source/.env` (your `GROQ_API_KEY`, `ADMIN_PASSWORD`, and optional `PORT`)
- `Source/chat_history.json` (created at runtime when `STATELESS_MODE` is `false`; export via Admin panel `/api/history/export` if you want backups)
- Compiled binaries and build folders (`Source/chatbot_updated.exe`, `build/`, `*.dll`, `*.tmp`, `*.bak`)
- Local Vercel link metadata (`.vercel/`, `.env.local`) — recreated by `vercel link`
- Vercel project secrets (`GROQ_API_KEY`, `ADMIN_PASSWORD`) — stored inside Vercel, not in Git
- Any local untracked folders (`Docs/`, `Notice/`)

---

## System Architecture & Request Flow

```mermaid
flowchart LR
    UI["Web SPA (Vanilla JS, Marked, Highlight.js, DOMPurify)"]
    Pre["Pre-Routing Security Filter (Host, Origin/Referer CSRF, CSP, TRACE Block)"]
    Rate["Sliding-Window Rate Limiter & Admin Auth (timingSafeCompare)"]
    Core["chatbot_core.hpp (Normalize, Synonym Expand, Score, Atomic Write)"]
    KB[("knowledge.json + RAM Cache")]
    Hist[("chat_history.json (or Browser-Local in STATELESS_MODE)")]
    Ext["libcurl Client (Groq LLM / Vision + DuckDuckGo/Wikipedia Search)"]

    UI -->|"HTTP JSON"| Pre --> Rate
    Rate -->|"/api/chat & /api/knowledge"| Core
    Core --> KB
    Rate --> Hist
    Core -->|"Groq Key Set (RAG / Web / Chat)"| Ext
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
    Guard->>Guard: Enforce Host, Origin, CSP & 60 req/min quota
    alt Instant keyword rule (greeting / thanks / bye)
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
            Web-->>AI: web_grounded_ai (or standard groq_ai if no snippets)
            AI-->>Client: Grounded LLM response
        else No API key / offline fallback
            RAG-->>Client: knowledge_file (>= 0.35) or fallback_no_api
        end
    end
    opt STATELESS_MODE == false
        Guard->>Disk: atomicWriteFile (MoveFileExA / rename)
    end
```

*(Note: `GET /api/knowledge/match` separately uses `topK = 1, minScore = 0.52` for direct high-confidence FAQ lookup.)*

---

## Engineering Trade-offs & Design Decisions

| Subsystem | Design Choice | Rejected Alternative | Concrete Engineering Rationale |
| :--- | :--- | :--- | :--- |
| **Backend Concurrency** | C++17 `cpp-httplib` with explicit `ThreadPool(64)` | Default small thread pool or Python WSGI/Flask | Blocking outbound `libcurl` Groq/web calls never starve incoming UI or history fetches; RAM-cached FAQ reads stay fast with zero external runtime. |
| **Local Retrieval Scoring** | Token-overlap + synonym mapping (`c++`→`cplusplus`, `where`→`location`) + `0.65x` qualifier-token penalty | Raw substring search or heavy vector DB dependencies | Prevents specialized FAQs (`"bca eligibility"`, `"bca fee"`) from outranking broad overview queries (`"what is bca"`) with zero external vector-store setup. |
| **Memory-Bounded Security** | Fixed eviction/pruning bounds on `loginAttempts` (`> 200`), `apiRateLimits` (`> 500`), `activeSessions` (`100`), and `refreshContexts` (`50`) | Unbounded `std::unordered_map` per IP / session | Prevents DoS heap exhaustion while maintaining constant-time token checks (`timingSafeCompare`) and strict CSP (`script-src 'self'`). |
| **Crash-Safe Storage** | Stage JSON mutations to `.tmp` files and swap via `MoveFileExA(..., MOVEFILE_WRITE_THROUGH)` / `std::rename` | In-place `std::ofstream` truncation | Guarantees `chat_history.json` and `knowledge.json` are never left half-written during power loss or mid-write interruption. |
| **Modular Core Extraction** | Pure retrieval, base64, filename sanitizer, and atomic I/O live in header-only `Source/chatbot_core.hpp` | Keeping 100% of logic tightly coupled inside `chatbot.cpp` | Allows standard `ctest` unit tests (`tests/test_chatbot.cpp`) to exercise production C++ functions directly with `-Wall -Wextra -Werror`. |

---

## Repository Map

```text
cpp-chatbot/
├── .github/workflows/ci.yml       # Ubuntu Linux CMake + CTest + zero-warning g++ CI pipeline
├── .gitignore                     # Ignores .env, build/, *.exe, .vercel/, Docs/, Notice/
├── .dockerignore                  # Excludes secrets, binaries, git metadata & local docs from container context
├── CMakeLists.txt                 # Cross-platform build for server executable & unit test binary
├── Dockerfile.vercel              # Multi-stage Linux build (runs C++ tests + compiles with libzip)
├── Source/
│   ├── .gitignore                 # Ignores chat_history.json, .env, *.dll, *.bak, *.tmp
│   ├── .env.example               # Template for GROQ_API_KEY and ADMIN_PASSWORD
│   ├── chatbot_core.hpp           # Pure C++17 RAG retrieval, base64, sanitize & atomic I/O
│   ├── chatbot.cpp                # Multithreaded cpp-httplib HTTP server, Groq client & DOCX extractor
│   ├── httplib.h / json.hpp       # Header-only cpp-httplib (v0.69.0) & nlohmann/json (v3.12.0)
│   ├── index.html / style.css / script.js
│   ├── vendor/                    # Locally bundled Marked, Highlight.js, and DOMPurify (zero CDN leaks)
│   ├── knowledge.json             # 297 verified institutional & technical FAQs (creativecollege.in + EoA 2026–27)
│   ├── build_updated.bat / run_updated.bat
│   └── README.md                  # Source directory reference
├── tests/
│   └── test_chatbot.cpp           # Standalone C++17 unit tests (retrieval, base64, security, atomic I/O)
├── DESIGN.md / PRODUCT.md         # Flat tonal UI design tokens & product specification
├── SECURITY.md                    # Threat model, HTTP headers, rate limiting & XXE/zip-bomb defenses
├── LICENSE                        # MIT License
└── README.md                      # Architecture, rebuild & deployment guide (this file)
```

*(Runtime file `Source/chat_history.json` is generated automatically when running locally with `STATELESS_MODE=false` and is ignored by `Source/.gitignore`.)*

---

## Technology Stack

- **Backend:** C++17, `cpp-httplib` (`v0.69.0`), `nlohmann/json` (`v3.12.0`), system OpenSSL `libcurl`, optional Linux `libzip` (`-DENABLE_LIBZIP` for `.docx`), POSIX Threads / `winpthread` (`ws2_32` on Windows)
- **Cloud AI Models:** Groq REST API — `openai/gpt-oss-120b` (chat, RAG, web grounding) and `qwen/qwen3.8-27b` (vision/image analysis)
- **Frontend:** HTML5, CSS3 (flat light-first tonal palette + dark mode toggle), Vanilla JS ES6+, locally vendored `Marked` (`v18.1.3`), `Highlight.js` (`v11.12.0`), `DOMPurify` (`v3.4.17`), inline SVGs
- **Build & CI:** CMake (`>= 3.16`), CTest, MSYS2 UCRT64 (`g++`) on Windows, Ubuntu GCC + `libcurl4-openssl-dev` in GitHub Actions, multi-stage Debian Bookworm Docker image on Vercel

---

## REST API Specification

General API endpoints are rate-limited to **60 req/min** per IP. Admin endpoints require header `X-Admin-Token` (issued for **24 hours** by `/api/admin/login`, which locks out for **15 minutes** after **5** failed attempts).

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/`, `/style.css`, `/script.js`, `/vendor/*` | Public | Serve SPA frontend and locally bundled vendor libraries |
| `GET` | `/api/rag/status` | Public | Report engine architecture, active Groq model, `stateless_mode`, and `max_upload_bytes` |
| `POST` | `/api/chat` | Rate-limited | Hybrid chat (`mode`: `auto` \| `offline` \| `web`; accepts client `history` array in stateless mode) |
| `POST` | `/api/file-read` | Rate-limited | Upload & analyze `TXT`, `DOCX`, `PNG`, `JPG`, `JPEG`, `WEBP`, `GIF`, or `BMP` (`<= 15 MiB` local, `<= 3 MiB` cloud) |
| `POST` | `/api/refresh` | Rate-limited | Regenerate a response turn using cached conversation/file context |
| `GET` | `/api/history` | Public | List active conversation sessions (always empty `[]` when `STATELESS_MODE=1`) |
| `GET` | `/api/history/export` | Admin Token | Download `chat_history.json` attachment (returns `[]` in stateless mode) |
| `POST` | `/api/history/clear` | Admin Token | Clear stored chat history atomically (no-op in stateless mode) |
| `POST` | `/api/history/delete` | Admin Token | Delete a specific conversation thread (no-op in stateless mode) |
| `POST` | `/api/admin/login` | Lockout-protected | Verify password (`timingSafeCompare`) and issue 24h admin token |
| `POST` | `/api/admin/logout` | Admin Token | Invalidate active admin token |
| `GET` | `/api/knowledge` | Public | List all 297 institutional and programming FAQs |
| `GET` | `/api/knowledge/match?q=...` | Public | Evaluate direct local FAQ matching (`minScore = 0.52`) |
| `POST` | `/api/knowledge/add` / `update` / `delete` | Admin Token | Mutate FAQ store atomically without recompiling (returns `403` when `STATELESS_MODE=1`) |

---

## Troubleshooting

| Symptom | Cause | Fix |
| :--- | :--- | :--- |
| `index.html was not found` or empty UI / `.env` ignored | Server was started from repo root instead of `Source/` | `cd Source` before running `../build/chatbot_server` (or use `Source\run_updated.bat`). |
| `ERROR: Cannot bind to 127.0.0.1:8080` | Another process is already using port `8080` | Set `PORT=8081` in `Source/.env` (or close the existing server) and restart. |
| `ERROR: g++ compiler not found in C:\msys64\ucrt64\bin` | MSYS2 UCRT64 not installed or missing packages | Install MSYS2 at `C:\msys64` and run `pacman -S --needed mingw-w64-ucrt-x86_64-gcc mingw-w64-ucrt-x86_64-curl mingw-w64-ucrt-x86_64-cmake`. |
| `DOCX reading in this build requires Windows or libzip support.` | Linux binary compiled via `CMakeLists.txt` without `-DENABLE_LIBZIP` | Install `libzip-dev` and build using **Option C** (manual `g++`) or **Option D** (`Dockerfile.vercel`). |
| Cannot log in to Admin panel | `ADMIN_PASSWORD` is unset or set to `admin` | Check the server terminal on startup — a random 128-bit password is printed there. Or set a fixed `ADMIN_PASSWORD` in `Source/.env`. |
| `fallback_no_api` or offline-only answers | `GROQ_API_KEY` missing in `Source/.env` / env | Add a valid `GROQ_API_KEY` from [https://console.groq.com/](https://console.groq.com/) and restart. Local Campus FAQs still work without it. |
| `403 Forbidden: Invalid or missing Host header` | Accessed via non-localhost hostname without proxy config | Use `http://127.0.0.1:8080` locally, or set `ALLOWED_HOSTS` / `TRUST_PROXY=1` behind a reverse proxy. |
| `403` when editing FAQs on Vercel | Intentional read-only cloud demo (`STATELESS_MODE=1`) | Edit `Source/knowledge.json` locally (or via Admin panel in local mode with `STATELESS_MODE=false`) and redeploy. |

---

## Known Limitations & Roadmap

- **Cloud Demo Constraints (Vercel):** Runs in `STATELESS_MODE=1` (browser-local history only for cross-visitor privacy, read-only FAQ store, 3 MB upload cap under Vercel's 4.5 MB request body limit) and scales to zero when idle. Adding external persistence (Postgres/Turso/Redis) and Blob uploads would remove those demo constraints.
- **CMake Linux `.docx` Support:** `CMakeLists.txt` builds without `libzip`; adding optional `find_package(PkgConfig)` + `libzip` detection would unify Linux `.docx` builds between CMake and `Dockerfile.vercel`.
- **Further Modular Decomposition:** Core pure functions (`Source/chatbot_core.hpp`) are separated and unit-tested, while HTTP routing (`Source/chatbot.cpp`) and frontend UI (`Source/script.js`) can be further split into per-domain modules over time.
- **Live Cloud End-to-End Tests:** CI verifies core C++ logic, security primitives, atomic writes, and zero-warning server builds offline; live Groq API HTTP integration relies on external credentials.

---

## Live Links & Author

- **Live Demo:** [https://cpp-chatbot.vercel.app](https://cpp-chatbot.vercel.app)
- **Source Repository:** [https://github.com/asutoshsahu-dev/cpp-chatbot](https://github.com/asutoshsahu-dev/cpp-chatbot)
- **College Portal (RAG Source):** [https://creativecollege.in](https://creativecollege.in)
- **Developer:** Asutosh Sahu (Creative Techno College, Angul — UG: Utkal University | PG MBA/MCA: BPUT, Bhubaneswar)

---

## Security & License

- See [SECURITY.md](SECURITY.md) for the complete threat model and secret management rules.
- Licensed under the [MIT License](LICENSE).
