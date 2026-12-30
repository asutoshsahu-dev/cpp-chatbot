# ChatBot Assistant (`CTC Assistant`)

**A fast C++17 chatbot web app that answers campus FAQs offline, searches the live web, reads files and images, and falls back safely when the internet drops.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-cpp--chatbot.vercel.app-0071E3?logo=vercel&logoColor=white)](https://cpp-chatbot.vercel.app)
[![CI](https://github.com/asutoshsahu-dev/cpp-chatbot/actions/workflows/ci.yml/badge.svg)](https://github.com/asutoshsahu-dev/cpp-chatbot/actions/workflows/ci.yml)
[![C++17](https://img.shields.io/badge/C%2B%2B-17-00599C)](#tech-stack)
[![Security](https://img.shields.io/badge/Security-Policy-green)](SECURITY.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> **Live Demo:** **[https://cpp-chatbot.vercel.app](https://cpp-chatbot.vercel.app)**  
> **Security Details:** [SECURITY.md](SECURITY.md) · **Source Guide:** [Source/README.md](Source/README.md)

---

## At a Glance

- **What it is:** A full-stack web chatbot built with a **native C++17 server** and a **zero-framework HTML/CSS/JavaScript UI** — no Python or Node.js runtime needed.
- **Why it stands out:** Combines **Hybrid RAG (Okapi BM25 + `1024`-dim TF-IDF vector search + Reciprocal Rank Fusion)** over `297` verified college & CS FAQs with **Groq Cloud AI**, **live web search**, and **safe offline fallback** so it never crashes during outages.
- **Key numbers:** `14,088` core source lines (`C++17`, `HTML`, `CSS`, `JS`) · `297` FAQs · `83.3%` Hit@1 / `90.5%` Recall@4 / `85.7%` fact grounding / `100%` OOS abstention (`473 µs` p50) · `19` API routes · `7` unit test suites · `0` external JS CDNs.
- **Cloud & CI:** Automated Ubuntu **CMake + CTest** CI (`-Wall -Wextra -Werror`) and multi-stage **Docker** deployment on **Vercel Container Runtime**.
- **Security:** Defense-in-depth headers (CSP, CSRF, Host guard), constant-time admin auth, rate limiting, `gsk_` key redaction, safe `.docx` extraction, and local **DOMPurify** XSS filtering.
- **Ownership:** Independently designed, built, tested, secured, and deployed by **Asutosh Sahu** (BCA 2nd Semester project at Creative Techno College, Angul).

---

## Why I Built This

Students and visitors at Creative Techno College need quick, reliable answers about courses, fees, admissions, eligibility, hostels, and placements — plus everyday coding help.

- **Static pages** make users dig through scattered menus and PDFs.
- **Simple keyword bots** miss differently worded questions (like `cpp` vs `C++`, or `where` vs `location`) and cannot read files.
- **AI-only chatbots** can guess wrong college numbers, waste API calls on simple `"hi"`/`"bye"` messages, and break completely when the internet is down.

**My solution:** Answer greetings and verified campus facts **locally in memory first**, use **Groq AI + live web search** only when needed, and switch to **offline mode automatically** whenever a network or API error occurs.

---

## How It Works

Users can switch between three simple modes from the top bar:

| Mode | API Value | What It Does |
| :--- | :--- | :--- |
| **Smart Mode** *(default)* | `auto` | Checks greetings and saved FAQs first, then uses Groq AI (or live web search) when online. Falls back offline if needed. |
| **Offline Mode** | `offline` | Answers from greetings and the `297` saved FAQs in memory — **zero internet or API key required**. |
| **Web Search** | `web` | Searches DuckDuckGo (with Wikipedia fallback) and summarizes up to `4` live snippets with source links using Groq AI. |

### Architecture Overview

```mermaid
flowchart LR
    UI["Web UI (HTML, CSS, Vanilla JS + Local Vendor Libs)"]
    Guard["Security Filter (Host, Origin/CSRF, CSP, TRACE Block)"]
    Rate["Rate Limiter (60 req/min, 5-fail/15m) & Admin Auth"]
    Core["chatbot_core.hpp (BM25 + 1024d Vector + RRF, Base64, Sanitize, Atomic I/O)"]
    KB[("knowledge.json (297 FAQs + RAM Cache)")]
    Hist[("chat_history.json (Local) / Browser Storage (Cloud)")]
    Ext["libcurl HTTPS (Groq LLM/Vision + DuckDuckGo/Wikipedia)"]

    UI -->|"HTTP JSON"| Guard --> Rate
    Rate -->|"/api/chat & /api/knowledge"| Core
    Core --> KB
    Rate --> Hist
    Core -->|"When online & key set"| Ext
```

### Request Flow (4-Step Pipeline)

```mermaid
sequenceDiagram
    participant User as Browser UI
    participant Guard as Security & Rate Limit
    participant Local as Local FAQ Search (RAM)
    participant AI as Groq AI (libcurl)
    participant Web as DuckDuckGo / Wikipedia
    participant Disk as Safe File Save (.tmp swap)

    User->>Guard: POST /api/chat (message, mode, history?)
    Guard->>Guard: Host, CSRF, CSP & 60 req/min check
    alt Greeting / thanks / goodbye
        Guard-->>User: Instant reply (keyword_rule)
    else Offline Mode
        Guard->>Local: Search 297 FAQs (minScore=0.25)
        Local-->>User: Verified FAQ (>= 0.35) or offline notice
    else Smart Mode or Web Search
        opt Smart Mode
            Guard->>Local: Search 297 FAQs (minScore=0.30)
        end
        alt GROQ_API_KEY configured & FAQs matched
            Local->>AI: Grounded answer with FAQs + up to 10 turns
            AI-->>User: rag_ai reply (local FAQ fallback if API fails)
        else GROQ_API_KEY configured
            Guard->>Web: Fetch up to 4 live snippets (6s timeout)
            Web-->>AI: web_grounded_ai (or standard groq_ai)
            AI-->>User: AI reply with citations
        else No API key / offline
            Local-->>User: Verified FAQ (>= 0.35) or guidance notice
        end
    end
    opt STATELESS_MODE == false
        Guard->>Disk: atomicWriteFile (MoveFileExA / std::rename)
    end
```

---

## Features

| Area | Feature | Status | Plain-English Summary |
| :--- | :--- | :--- | :--- |
| **Chat & AI** | Greetings, Thanks & Goodbyes | Implemented | Replies immediately to common words (`hi`, `bye`, `thanks`) with zero API call. |
| **Chat & AI** | Hybrid RAG (BM25 + Vector + RRF) | Implemented | Fuses field-weighted **Okapi BM25** + **`1024`-dim pre-hash TF-IDF char n-gram/token vectors** via **RRF (`k=60`)** over `297` FAQs (`92` synonyms, fuzzy qualifier guard). |
| **Chat & AI** | 3 Selectable Modes | Implemented | **Smart Mode**, **Offline Mode**, and **Web Search** right in the header dropdown. |
| **Chat & AI** | Cloud AI + Live Web Grounding | Implemented | Groq `openai/gpt-oss-120b` with up to `10` turns of memory and DuckDuckGo/Wikipedia search. |
| **Chat & AI** | Safe Offline Fallback | Implemented | Keeps working with saved FAQs even with no API key or internet connection. |
| **Chat & AI** | Regenerate Reply (`/api/refresh`) | Partial | Works from a `50`-entry RAM cache *(loses history in stateless cloud mode or on cache miss)*. |
| **Files & UI** | Text, Word & Image Reading | Partial | Reads `.txt`, `.docx`, and `6` image types (`.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.bmp`). *(CMake Linux omits `libzip`; requires `GROQ_API_KEY` even for `.txt`.)* |
| **Files & UI** | Chat History & `.txt` Export | Implemented | Search, reopen, delete, clear, or download selected conversations as `.txt`. |
| **Files & UI** | Inline Prompt Editing | Implemented | Edit a previous non-file message, trim that branch, and restore the UI cleanly on error. |
| **Files & UI** | Campus FAQs Directory | Implemented | Searchable, `10`-per-page view of all `297` FAQs with category filter pills (`All`, `College & Admissions`, `Courses & Fees`, `Coding & Study`, `About Assistant`). |
| **Files & UI** | Dark Mode, Markdown & Shortcuts | Implemented | Clean Light/Dark theme, colored code blocks, copy button, `/` focuses input, `Ctrl+Shift+A` opens admin login. |
| **Admin Portal** | Faculty & Staff Login | Implemented | Timing-safe password check, 128-bit 24-hour token (`X-Admin-Token`), `5`-fail / `15 min` lockout. |
| **Admin Portal** | Live FAQ Add / Edit / Delete | Implemented | Saves atomically to `knowledge.json` without restarting or recompiling *(read-only `403` on cloud demo)*. |
| **Admin Portal** | Server History Export / Clear | Backend / Admin | Clear/delete require `X-Admin-Token`; `GET /api/history/export` is API-only (no UI button yet). |
| **Security** | Browser, Rate & Secret Safety | Implemented | Strict CSP, CSRF checks, Host guard, `60 req/min/IP` limit, `gsk_` redaction, XXE-disabled `.docx` parsing. |

---

## Engineering Highlights & Trade-Offs

Decisions I can walk through in detail during an SDE interview:

1. **Bounded Thread Pool (`httplib::ThreadPool(64)`):** Outbound `libcurl` calls to Groq can wait up to `60s`. A dedicated 64-worker pool keeps slow AI requests from blocking fast local UI and FAQ reads.
2. **Pure C++17 Hybrid RAG (`BM25 + 1024d Vector + RRF`) Over a Heavy Vector DB:** Combines exact field-weighted Okapi BM25 (`k1=1.2, b=0.75`) with Weinberger signed feature-hashed TF-IDF vectors (canonical tokens + boundary-padded char `3–5` n-grams, **exact pre-hash IDF** to avoid collision bias) fused by Reciprocal Rank Fusion (`k=60`), plus a bigram-Dice fuzzy qualifier guard (`0.65×`). Runs completely offline in **`0.47 ms` p50** with zero Python/vector-DB overhead.
3. **Pure Testable Core (`Source/chatbot_core.hpp`):** Keeping `HybridRagIndex`, normalization, synonym mapping, Base64 decoding, filename safety, timing-safe compare, and atomic writes in a header-only pure module lets `tests/test_chatbot.cpp` (`7` suites) and `tests/eval_rag.cpp` (`48` real queries) run under `-Wall -Wextra -Werror` without spinning up an HTTP server.
4. **Crash-Safe File Persistence (`atomicWriteFile`):** All JSON updates write to a `.tmp` file, flush, close, and swap atomically (`MoveFileExA` on Windows, `std::rename` on Linux/macOS) so sudden crashes cannot corrupt saved FAQs or chat logs.
5. **Stateful Desktop vs. Stateless Cloud Mode:** Desktop runs persist chats to `chat_history.json` and allow staff FAQ edits; cloud demo mode (`VERCEL=1` / `STATELESS_MODE=1`) keeps chats browser-local and FAQs read-only to prevent cross-visitor data leakage.

---

## Tech Stack

| Layer | Tool / Library | Version | Role |
| :--- | :--- | :--- | :--- |
| **Backend** | ISO C++17 | `-std=c++17` | HTTP server, FAQ matching, security checks, file I/O, unit tests |
| **Web Server** | `cpp-httplib` | `v0.69.0` (header-only) | Embedded multithreaded REST server (`ThreadPool(64)`) |
| **JSON** | `nlohmann/json` | `v3.12.0` (header-only) | Request/response parsing and JSON storage |
| **HTTPS Client** | `libcurl` (OpenSSL) | System package | TLS-verified calls (`SSL_VERIFYPEER=1`, `SSL_VERIFYHOST=2`) |
| **DOCX Parsing** | PowerShell `.NET ZipFile` / `libzip` | Win built-in / Linux `-DENABLE_LIBZIP` | Safe `word/document.xml` extraction (`50 MiB` cap, XXE off) |
| **Cloud AI** | Groq REST API | `openai/gpt-oss-120b` & `qwen/qwen3.8-27b` | Text, RAG, web summary, document Q&A, and image OCR/vision |
| **Web Search** | DuckDuckGo HTML + Wikipedia API | Live HTTPS | Real-time snippet fallback (up to `4` results, `6s` timeout) |
| **Frontend** | HTML5, CSS3, Vanilla JS | ES6+ (`"use strict"`) | Zero-framework SPA, native `<dialog>`, Light/Dark UI |
| **UI Libraries** | Marked, Highlight.js, DOMPurify | `v18.1.3`, `v11.12.0`, `v3.4.17` | Locally vendored in `Source/vendor/` (no external JS CDNs) |
| **Build, Test & CI** | CMake, CTest, MSYS2 UCRT64, GCC, GitHub Actions | CMake `>= 3.16` | Cross-platform builds, `7` strict unit test suites, and `rag_eval` benchmark |
| **Hosting** | Docker + Vercel Container Runtime | `debian:bookworm-slim` | Multi-stage image ([Dockerfile.vercel](Dockerfile.vercel)) |

---

## Hybrid RAG Eval Scorecard

Reproducible offline benchmark (`tests/eval_rag.cpp`) run on the real **`Source/knowledge.json` (`297` docs)** using **`tests/eval_dataset.json` (`48` queries: `42` answerable + `6` out-of-scope)**, compiled with GCC 16.2.0 (`-std=c++17 -O2 -Wall -Wextra -Werror`).

- **One-time index build:** `28.87 ms` (`1024`-dim L2-normalized float vectors, `20` warm latency passes per method, abstention threshold `0.35`).

| Method | Hit@1 | Hit@4 (Recall@4) | MRR | Fact Grounding | OOS Abstention | Latency p50 | Latency p95 | Latency mean |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Legacy Overlap** *(old baseline)* | `69.0%` (`29/42`) | `76.2%` (`32/42`) | `0.726` | `69.0%` (`29/42`) | `100.0%` (`6/6`) | `1,842 µs` | `2,126 µs` | `1,388 µs` |
| **BM25 Only** *(Okapi BM25F)* | `69.0%` (`29/42`) | `71.4%` (`30/42`) | `0.702` | `64.3%` (`27/42`) | `100.0%` (`6/6`) | `115 µs` | `175 µs` | `101 µs` |
| **Vector Only** *(`1024`-dim TF-IDF)* | `78.6%` (`33/42`) | `88.1%` (`37/42`) | `0.823` | `73.8%` (`31/42`) | `100.0%` (`6/6`) | `382 µs` | `457 µs` | `375 µs` |
| **Hybrid RRF** *(production)* | **`83.3%` (`35/42`)** | **`90.5%` (`38/42`)** | **`0.863`** | **`85.7%` (`36/42`)** | **`100.0%` (`6/6`)** | **`473 µs`** | **`558 µs`** | **`492 µs`** |

### Hit@1 by Query Type

| Category | Legacy Overlap | BM25 Only | Vector (`1024`-dim) | Hybrid RRF |
| :--- | :---: | :---: | :---: | :---: |
| Exact campus facts | `12/12` | `12/12` | `12/12` | **`12/12`** |
| Synonyms / paraphrases | `6/10` | `6/10` | `4/10` | `5/10` |
| **Typos / misspellings** | `1/10` | `2/10` | `7/10` | **`8/10`** |
| Broad vs. sub-topic qualifiers | `6/6` | `6/6` | `6/6` | **`6/6`** |
| Technical / CS study | `4/4` | `3/4` | `4/4` | **`4/4`** |

### Key Takeaways & Honest Measurement Notes
- **+14.3 pts Hit@1 & Recall@4, +16.7 pts fact grounding, 3.9× faster p50 latency** vs. the legacy token-overlap engine — and **8× better typo recovery** (`8/10` vs. `1/10`) with **zero false-positive FAQ hits** on out-of-scope queries (`6/6` abstained).
- **What the vector index is (and is not):** It is a deterministic **`1024`-dim signed TF-IDF vector index** (canonical word tokens + character `3–5` n-grams, exact pre-hash IDF, cosine similarity) — **not** neural embeddings. That is why typos jump from `1/10` to `8/10`, while unseen semantic synonyms (`"cost"` vs. `"fee"`, `"residence room"` vs. `"hostel"`, `"food"` vs. `"canteen"`) still miss and remain the top motivation for adding neural embeddings next.
- **What "Fact Grounding" measures:** Extractive faithfulness — whether the top-1 retrieved answer contains all required ground-truth facts/entities (e.g., `518`, `1-44253288213`, `95%`, `Utkal`) — plus `OOS Abstention` for unanswerable queries. It is **not** an LLM-as-a-judge prose faithfulness score.

### Reproduce the Benchmark
```bash
g++ -std=c++17 -O2 -Wall -Wextra -Werror -ISource tests/eval_rag.cpp -o build/rag_eval
./build/rag_eval Source/knowledge.json tests/eval_dataset.json
```

---

## Quick Start

> **Important:** Always run the compiled server **from inside `Source/`** so it can find `index.html`, `style.css`, `script.js`, `./vendor`, `knowledge.json`, `chat_history.json`, and `.env`.

### Prerequisites
- **Windows 10/11 (MSYS2 UCRT64):** Install [MSYS2](https://www.msys2.org/) at `C:\msys64`, open **MSYS2 UCRT64**, and run:
  ```bash
  pacman -S --needed mingw-w64-ucrt-x86_64-gcc mingw-w64-ucrt-x86_64-curl mingw-w64-ucrt-x86_64-cmake
  ```
- **Ubuntu / Debian:**
  ```bash
  sudo apt-get update
  sudo apt-get install -y cmake g++ libcurl4-openssl-dev libzip-dev
  ```
- **macOS *(community / untested)*:** Install `cmake`, `curl`, and `libzip` via Homebrew, then follow Option B or C.

### Clone
```bash
git clone https://github.com/asutoshsahu-dev/cpp-chatbot.git
cd cpp-chatbot
```

### Option A — Windows One-Click
```cmd
cd Source
build_updated.bat
run_updated.bat
```
Automatically builds `chatbot_updated.exe` and opens **`http://127.0.0.1:8080`**.

### Option B — CMake & Unit Tests (Cross-Platform)
```bash
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --parallel
ctest --test-dir build --output-on-failure

cd Source && ../build/chatbot_server      # Linux / macOS
# Windows CMD: cd Source && ..\build\chatbot_server.exe
```
*(Note: `CMakeLists.txt` does not link `libzip` on Linux yet; use Option C or D for Linux `.docx` support.)*

### Option C — Linux Manual `g++` (With `libzip` DOCX & Strict `-Werror`)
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

### Deploy on Vercel (Container Runtime)
1. Install CLI and sign in: `npm install -g vercel && vercel login`
2. Link project (`Framework Preset`: **Container**): `vercel link`
3. Add secrets: `vercel env add GROQ_API_KEY production` and `vercel env add ADMIN_PASSWORD production` (`Dockerfile.vercel` sets `PORT=80`, `BIND_HOST=0.0.0.0`, `TRUST_PROXY=1`, `STATELESS_MODE=1`, `MAX_UPLOAD_BYTES=3145728`).
4. Deploy: `vercel deploy --prod`
5. Smoke test `/api/rag/status` (`"stateless_mode": true`) and `/api/knowledge` (`297` entries).

---

## Configuration

Offline FAQ mode works with **no `.env` file at all**. To enable Groq AI or set a fixed admin password, copy `Source/.env.example` to `Source/.env`. Note that `Source/.env` reads **only** `GROQ_API_KEY`, `ADMIN_PASSWORD`, and `PORT`; all other settings come from OS environment variables.

| Variable | Source | Local Default | Cloud (`VERCEL=1`) | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `GROQ_API_KEY` | `.env` / OS env | `""` (offline) | Secret | Enables Groq text, vision, and web-grounded AI |
| `ADMIN_PASSWORD` | `.env` / OS env | Random 128-bit hex* | Secret | Staff portal login (*auto-generated if blank or `"admin"`) |
| `CHATBOT_ADMIN_PASSWORD` | OS env only | *(unset)* | *(unset)* | Legacy fallback if `ADMIN_PASSWORD` is blank or `"admin"` |
| `PORT` | `.env` / OS env | `8080` | `80` | Server port (`1`–`65535`) |
| `BIND_HOST` | OS env only | `127.0.0.1` | `0.0.0.0` | Network interface (keep loopback locally) |
| `TRUST_PROXY` | OS env only | `false` | `true` | Trusts reverse-proxy forwarded IP/Host headers |
| `STATELESS_MODE` | OS env only | `false` | `true` | Disables chat history disk writes; read-only FAQs (`403`) |
| `MAX_UPLOAD_BYTES` | OS env only | `15728640` (`15 MiB`) | `3145728` (`3 MiB`) | Decoded file upload cap (`1024`–`15728640`) |
| `ALLOWED_HOSTS` | OS env only | *(empty)* | Auto-adds Vercel URLs | Extra comma-separated allowed Host/Origin names |
| `VERCEL` | OS env only | *(unset)* | `1` | Switches defaults to cloud container mode |

---

## API Reference (All 19 Routes)

| Method | Endpoint | Access / Limit | Purpose |
| :--- | :--- | :--- | :--- |
| `MOUNT` | `/vendor/*` | Public | Serves locally bundled Marked, Highlight.js, and DOMPurify |
| `GET` | `/`, `/style.css`, `/script.js` | Public | Serves the web app frontend (`3` routes) |
| `GET` | `/api/rag/status` | Public | Engine mode, active model, `stateless_mode`, and upload limit |
| `POST` | `/api/chat` | `60 req/min/IP` | Main chat (`mode`: `auto` \| `offline` \| `web`; supports `history[]` and `edited_entry_id`) |
| `POST` | `/api/refresh` | `60 req/min/IP` | Regenerates a reply from the `50`-entry RAM cache |
| `POST` | `/api/file-read` | `60 req/min/IP` | Reads `TXT`, `DOCX`, `PNG`, `JPG`, `JPEG`, `WEBP`, `GIF`, `BMP` |
| `GET` | `/api/history` | Public (local) | Lists saved chats (`[]` in stateless cloud mode) |
| `GET` | `/api/history/export` | `X-Admin-Token` | Downloads raw `chat_history.json` *(API-only; no UI button yet)* |
| `POST` | `/api/history/clear` | `X-Admin-Token` | Clears server chat history safely |
| `POST` | `/api/history/delete` | `X-Admin-Token` | Deletes one `conversation_id` safely |
| `GET` | `/api/knowledge` | Public | Returns all `297` FAQs with computed category |
| `GET` | `/api/knowledge/match?q=...` | Public | Direct Hybrid RAG lookup (`minScore = 0.52`, includes `bm25_score`, `vector_score`, `rrf_score`, `retrieval_method`) |
| `POST` | `/api/knowledge/add` | `X-Admin-Token` | Adds an FAQ atomically (`403` in stateless mode) |
| `POST` | `/api/knowledge/update` | `X-Admin-Token` | Updates an FAQ atomically (`403` in stateless mode) |
| `POST` | `/api/knowledge/delete` | `X-Admin-Token` | Deletes an FAQ atomically (`403` in stateless mode) |
| `POST` | `/api/admin/login` | `5 fails / 15 min` | Timing-safe password check; issues 24-hour `X-Admin-Token` |
| `POST` | `/api/admin/logout` | Optional token | Invalidates the active admin token |

---

## Project Structure & Storage

```text
cpp-chatbot/
├── .github/workflows/ci.yml           # Ubuntu CMake + CTest + strict -Werror CI
├── .gitignore / .dockerignore         # Excludes secrets, binaries, DLLs, build & local folders
├── CMakeLists.txt                     # Cross-platform build & test config
├── Dockerfile.vercel                  # Multi-stage Debian container build (+ libzip + tests)
├── Source/                            # <-- REQUIRED runtime working directory
│   ├── .env.example                   # Template for GROQ_API_KEY, ADMIN_PASSWORD, PORT
│   ├── .gitignore                     # Ignores chat_history.json, .env*, *.exe, *.dll, *.tmp, *.bak
│   ├── chatbot_core.hpp               # Pure C++17 Hybrid RAG (BM25 + 1024d Vector + RRF), security & I/O (1,373 lines)
│   ├── chatbot.cpp                    # Multithreaded HTTP server, 19 routes & Groq client (4,269 lines)
│   ├── httplib.h / json.hpp           # Vendored cpp-httplib v0.69.0 & nlohmann/json v3.12.0
│   ├── index.html / style.css / script.js
│   ├── vendor/                        # Locally bundled Marked, Highlight.js & DOMPurify
│   ├── knowledge.json                 # 297 verified college & CS FAQs (1,190 lines)
│   ├── build_updated.bat / run_updated.bat
│   └── README.md
├── tests/
│   ├── test_chatbot.cpp               # 7 standalone C++17 unit test suites (209 lines)
│   ├── eval_rag.cpp                   # Reproducible Hybrid RAG benchmark harness (294 lines)
│   └── eval_dataset.json              # 48 grounded eval queries across 6 categories (392 lines)
├── SECURITY.md                        # Plain-English security posture & known gaps
├── LICENSE                            # MIT License (Copyright 2026 Asutosh Sahu)
└── README.md                          # This file
```

### Data Storage (No External Database Needed)

| Store | Where | Contents | Notes |
| :--- | :--- | :--- | :--- |
| `Source/knowledge.json` | Disk + RAM cache | `[{ "question", "answer" }]` | `297` entries (0 empty, 0 duplicates); synced with `creativecollege.in` & AICTE EoA 2026–27 (`518` seats) |
| `Source/chat_history.json` | Disk + RAM cache | `[{ "id", "conversationId", "date", "question", "answer", "source" }]` | Local stateful mode only (gitignored); corrupt files are left untouched |
| `localStorage` | Browser | `chatData`, `chatHistory` (max `20`), `activeConversationId`, `chatbotSettings` | Snapshots and Light/Dark theme preference |
| `sessionStorage` | Browser tab | `chatbotAdminToken` | Cleared when the tab closes or admin locks out |
| RAM maps | Server memory | `activeSessions` (`100`), `refreshContexts` (`50` FIFO), `loginAttempts`, `apiRateLimits` | Cleared on server restart |

### Not Stored in Git
- `Source/.env`, `.env.local`, `.vercel/`, `Source/chat_history.json`
- Compiled binaries (`Source/chatbot_updated.exe`, `build/`, `*.dll`, `*.tmp`, `*.bak`)
- Local untracked folder (`Sample File & Report/`)
- Share a clean secret-free ZIP anytime with: `git archive --format=zip -o ChatBot_Release.zip HEAD`

---

## Live Demo

Try the deployed stateless cloud version at **[https://cpp-chatbot.vercel.app](https://cpp-chatbot.vercel.app)** — no signup required.  
*(In the public demo, chats stay in your browser and FAQ editing is read-only.)*

---

## Quick Troubleshooting

- **`index.html was not found` / `.env` ignored:** Launch the executable from inside `Source/`.
- **`Cannot bind to 127.0.0.1:8080`:** Port is busy; add `PORT=8081` to `Source/.env`.
- **`DOCX reading... requires Windows or libzip`:** Build with Option C or D on Linux.
- **Admin login fails:** Check terminal startup logs for the auto-generated password, or set `ADMIN_PASSWORD` in `Source/.env`.
- **`403 Invalid or missing Host header`:** Open `http://127.0.0.1:8080` locally, or configure `ALLOWED_HOSTS` / `TRUST_PROXY=1`.
- **`403` editing FAQs on Vercel/Docker:** Expected read-only cloud demo behavior (`STATELESS_MODE=1`).

---

## Known Limitations & Roadmap

Being transparent about what is still rough — and what comes next:

### Current Limitations
- **Stateless cloud demo:** Vercel runs `STATELESS_MODE=1` (browser-local history, read-only FAQs, `3 MiB` upload cap, ephemeral RAM sessions).
- **Linux CMake `.docx` gap:** `CMakeLists.txt` does not detect `libzip` yet; `.docx` reading covers body paragraphs (`word/document.xml`) only.
- **Minor API/UI gaps:** Non-edit Groq failures return HTTP `200 ok: true` (`source: "api_error"`); local `GET /api/history` is unauthenticated; `GET /api/history/export` and `GET /api/knowledge/match` have no UI triggers; DuckDuckGo HTML parsing can be affected by markup changes.
- **Unit tests only in CI:** CI verifies core C++17 logic offline without end-to-end browser or live Groq tests.

### Planned Improvements
- Move from flat JSON files to **SQLite** (local) or **PostgreSQL / Redis + Blob storage** (cloud).
- Add **neural semantic embeddings** (to catch pure synonyms like `"cost"`/`"fee"` beyond TF-IDF char n-grams), **LLM-as-a-judge prose faithfulness evals**, **word-by-word (SSE) streaming**, **PDF / `.xlsx` parsing**, **voice mode (STT/TTS)**, **Odia & Hindi support**, **per-user accounts**, and optional **`llama.cpp`**.
- Add `libzip` detection to `CMakeLists.txt`, proper `502`/`503` upstream error codes, stateless `/api/refresh` history forwarding, and a UI trigger for JSON history export.
- Complete the security hardening items listed in [SECURITY.md](SECURITY.md) (auth-gated local `/api/history`, hashed admin password, LRU rate-limit eviction, magic-byte image checks, XML delimiter escaping).
- Split `Source/chatbot.cpp` and `Source/script.js` into smaller modules and add Playwright E2E tests.

---

## Author & Attribution

- **Author & Sole Developer:** **Asutosh Sahu** · [github.com/asutoshsahu-dev/cpp-chatbot](https://github.com/asutoshsahu-dev/cpp-chatbot)
- **Academic Context:** BCA 2nd Semester C++ project (Roll No: `03BCA2514`, session 2025–2026) at **Creative Techno College, Angul** (UG affiliated with Utkal University; PG MCA/MBA affiliated with BPUT Bhubaneswar), guided by **Mr. Swastik Ranjan Sahoo**, Dept. of Computer Application.
- **Ownership Note:** Originally assigned as a four-member group project; **Asutosh Sahu** independently handled the design, C++17 & frontend coding, testing, security hardening, and cloud deployment.

### License
Licensed under the **[MIT License](LICENSE)** — Copyright (c) 2026 **Asutosh Sahu**.

| Vendored Library | File | License |
| :--- | :--- | :--- |
| `cpp-httplib v0.69.0` | `Source/httplib.h` | MIT — Yuji Hirose |
| `nlohmann/json v3.12.0` | `Source/json.hpp` | MIT — Niels Lohmann |
| `marked v18.1.3` | `Source/vendor/marked.min.js` | MIT — MarkedJS |
| `DOMPurify v3.4.17` | `Source/vendor/purify.min.js` | Apache-2.0 OR MPL-2.0 — Cure53 |
| `Highlight.js v11.12.0` | `Source/vendor/highlight.min.js` & `github-dark.min.css` | License header preserved in file |
