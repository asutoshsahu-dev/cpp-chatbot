# ChatBot Assistant — C++17 Hybrid Local-RAG & Cloud AI Server

[![Live Demo](https://img.shields.io/badge/Live%20Demo-cpp--chatbot.vercel.app-0071E3?logo=vercel&logoColor=white)](https://cpp-chatbot.vercel.app)
[![CI](https://github.com/asutoshsahuofficial-png/cpp-chatbot/actions/workflows/ci.yml/badge.svg)](https://github.com/asutoshsahuofficial-png/cpp-chatbot/actions/workflows/ci.yml)
[![C++17](https://img.shields.io/badge/C%2B%2B-17-00599C)](#technology-stack)
[![Security](https://img.shields.io/badge/Security-Threat%20Model-green)](SECURITY.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> **🌐 Try It Live:** **[https://cpp-chatbot.vercel.app](https://cpp-chatbot.vercel.app)**  
> Deployed on **Vercel Container Runtime** (`Dockerfile.vercel`) running the real C++17 server on Linux with stateless browser-local chat privacy, Groq AI, Linux `libzip` `.docx` extraction, and **297 verified Campus FAQs** synced with [`creativecollege.in`](https://creativecollege.in/) and AICTE EoA 2026–27 (read-only demo, 3 MB upload limit on cloud).

A multithreaded **C++17 HTTP server (`cpp-httplib` + `libcurl` + `nlohmann/json`)** created by **Asutosh Sahu**, paired with a zero-framework SPA web frontend combining **sub-5 ms deterministic local knowledge retrieval**, **Groq Cloud LLM/Vision inference**, **hardened security middleware**, and **offline-resilient document/conversation persistence**.

---

## Table of Contents

1. [System Architecture & Request Flow](#system-architecture--request-flow)
2. [Engineering Trade-offs & Design Decisions](#engineering-trade-offs--design-decisions)
3. [Repository Map](#repository-map)
4. [Technology Stack](#technology-stack)
5. [Build, Test & Run (CMake & Windows MSYS2)](#build-test--run)
6. [REST API Specification](#rest-api-specification)
7. [Known Limitations & Roadmap](#known-limitations--roadmap)
8. [Security & License](#security--license)

---

## System Architecture & Request Flow

```mermaid
flowchart LR
    UI["Web SPA (Vanilla JS, Marked, Highlight.js, DOMPurify)"]
    Pre["Pre-Routing Security Filter (Host, Origin/Referer CSRF, CSP, TRACE Block)"]
    Rate["Sliding-Window Rate Limiter & Admin Auth (timingSafeCompare)"]
    Core["chatbot_core.hpp (Normalize, Synonym Expand, Score, Atomic Write)"]
    KB[("knowledge.json + RAM Cache")]
    Hist[("chat_history.json + Atomic .tmp Swap")]
    Ext["libcurl Client (Groq LLM / Vision + Web Grounding)"]

    UI -->|"HTTP JSON / 127.0.0.1"| Pre --> Rate
    Rate -->|"/api/chat & /api/knowledge"| Core
    Core --> KB
    Rate --> Hist
    Core -->|"Score < threshold & API key set"| Ext
```

```mermaid
sequenceDiagram
    participant Client as Browser SPA
    participant Guard as Pre-Routing & Rate Limit
    participant RAG as Local Retriever (RAM Cache)
    participant AI as Groq Cloud (libcurl)
    participant Disk as Atomic Storage (.tmp swap)

    Client->>Guard: POST /api/chat (Host: localhost)
    Guard->>Guard: Enforce Host, Origin, CSP & 60 req/min quota
    Guard->>RAG: retrieveRelevantKnowledgeItems(query)
    alt Match >= 0.52 or Offline
        RAG-->>Client: Sub-5 ms deterministic FAQ response
    else Low confidence & GROQ_API_KEY configured
        RAG->>AI: Send top retrieved chunks + conversation context
        AI-->>Client: Grounded LLM response
    end
    Guard->>Disk: atomicWriteFile (MoveFileExA / rename)
```

---

## Engineering Trade-offs & Design Decisions

| Subsystem | Design Choice | Rejected Alternative | Concrete Engineering Rationale |
| :--- | :--- | :--- | :--- |
| **Backend Concurrency** | C++17 `cpp-httplib` with explicit `ThreadPool(64)` | Default small thread pool or Python WSGI/Flask | Blocking outbound `libcurl` Groq/web calls never starve incoming localhost UI or history fetches; RAM-cached FAQ reads stay under `5 ms`. |
| **Local Retrieval Scoring** | Token-overlap + synonym mapping (`c++`→`cplusplus`, `where`→`location`) + `0.65x` qualifier-token penalty | Raw substring search or heavy vector DB dependencies | Prevents specialized FAQs (`"bca eligibility"`, `"bca fee"`) from outranking broad overview queries (`"what is bca"`) with zero external vector-store setup. |
| **Memory-Bounded Security** | Fixed eviction/pruning bounds on `loginAttempts` (`> 200`), `apiRateLimits` (`> 500`), `activeSessions` (`100`), and `refreshContexts` (`50`) | Unbounded `std::unordered_map` per IP / session | Prevents DoS heap exhaustion while maintaining constant-time token checks (`timingSafeCompare`) and strict CSP (`script-src 'self'`). |
| **Crash-Safe Storage** | Stage JSON mutations to `.tmp` files and swap via `MoveFileExA(..., MOVEFILE_WRITE_THROUGH)` / `std::rename` | In-place `std::ofstream` truncation | Guarantees `chat_history.json` and `knowledge.json` are never left half-written during power loss or mid-write interruption. |
| **Modular Core Extraction** | Pure retrieval, base64, filename sanitizer, and atomic I/O live in header-only `Source/chatbot_core.hpp` | Keeping 100% of logic tightly coupled inside `chatbot.cpp` | Allows standard `ctest` unit tests (`tests/test_chatbot.cpp`) to exercise production C++ functions directly with `-Wall -Wextra -Werror`. |

---

## Repository Map

```text
cpp-chatbot/
├── .github/workflows/ci.yml       # Ubuntu Linux CMake + CTest + zero-warning g++ CI pipeline
├── CMakeLists.txt                 # Cross-platform build for server executable & unit test binary
├── Dockerfile.vercel              # Multi-stage Linux build for Vercel Container Runtime (runs C++ tests + libzip)
├── .dockerignore                  # Excludes secrets, binaries, git metadata & local docs from container context
├── Source/
│   ├── chatbot_core.hpp           # Extracted pure C++17 RAG retrieval, crypto/base64, sanitize & atomic I/O
│   ├── chatbot.cpp                # Multithreaded cpp-httplib HTTP server, libcurl Groq client & DOCX runner
│   ├── httplib.h / json.hpp       # Header-only cpp-httplib (v0.69.0) & nlohmann/json (v3.12.0)
│   ├── index.html / style.css / script.js
│   ├── vendor/                    # Locally bundled Marked, Highlight.js, and DOMPurify (zero CDN leaks)
│   ├── knowledge.json             # 297 verified institutional & technical FAQs (creativecollege.in + EoA 2026–27)
│   ├── .env.example               # Template for local GROQ_API_KEY, ADMIN_PASSWORD, and PORT
│   ├── build_updated.bat / run_updated.bat
│   └── README.md                  # Source directory reference
├── tests/
│   └── test_chatbot.cpp           # Standalone C++17 unit tests covering retrieval, base64, security & atomic I/O
├── DESIGN.md / PRODUCT.md         # Flat tonal UI design tokens & product specification
├── SECURITY.md                    # Threat model, HTTP headers, rate limiting & XXE/zip-bomb defenses
├── LICENSE                        # MIT License
└── README.md                      # Architecture, build & verification guide (this file)
```

---

## Technology Stack

- **Backend:** C++17, `cpp-httplib` (`v0.69.0`), `nlohmann/json` (`v3.12.0`), `libcurl` (`v8.22.0` / system OpenSSL libcurl), POSIX Threads / `winpthread`
- **Frontend:** HTML5, CSS3 (flat light-first tonal palette + dark mode toggle), Vanilla JS ES6+, locally vendored `Marked.js` (`v18.1.3`), `Highlight.js` (`v11.12.0`), `DOMPurify` (`v3.4.17`), inline SVGs
- **Build & CI:** CMake (`>= 3.16`), CTest, MSYS2 UCRT64 (`g++`) on Windows, Ubuntu GCC + `libcurl4-openssl-dev` in GitHub Actions

---

## Build, Test & Run

### 1. Cross-Platform Build & Unit Tests (CMake — Linux / macOS / MSYS2)

```bash
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --parallel
ctest --test-dir build --output-on-failure
```

### 2. Standalone Strict Compiler Check (`g++`)

```bash
# Run zero-dependency C++17 unit tests with strict warnings as errors
g++ -std=c++17 -Wall -Wextra -Werror -ISource tests/test_chatbot.cpp -o chatbot_tests
./chatbot_tests
```

### 3. Windows MSYS2 One-Click Build & Launch

1. Configure environment variables in `Source/.env` (optional `GROQ_API_KEY`; if omitted, local RAG responds cleanly offline; if `ADMIN_PASSWORD` is left blank/`admin`, a random 128-bit session password is generated at startup):
   ```cmd
   cd Source
   copy .env.example .env
   ```
2. Compile `chatbot_updated.exe` (output is gitignored) and start the server:
   ```cmd
   build_updated.bat
   run_updated.bat
   ```
3. Open **`http://127.0.0.1:8080`** in your browser.

---

## REST API Specification

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/chat` | Rate-limited | Hybrid conversational endpoint (local RAG match + Groq fallback) |
| `POST` | `/api/file-read` | Rate-limited | Upload and extract `.txt`, `.docx` (Windows PowerShell or Linux `libzip`), or image payloads (`<= 15 MiB` local, `<= 3 MiB` Vercel) |
| `POST` | `/api/refresh` | Rate-limited | Regenerate a response turn using cached conversation/file context |
| `GET` | `/api/history` | Public | Fetch active conversation sessions from RAM/disk cache |
| `POST` | `/api/history/clear` | Admin Token | Clear stored chat history atomically |
| `GET` | `/api/history/export` | Admin Token | Download sanitized `chat_history.json` attachment |
| `POST` | `/api/history/delete` | Admin Token | Delete a specific conversation thread |
| `POST` | `/api/admin/login` | Lockout-protected | Verify password (`timingSafeCompare`) and issue 24h admin token |
| `POST` | `/api/admin/logout` | Admin Token | Invalidate active admin token |
| `GET` | `/api/knowledge` | Public | List institutional and programming FAQs |
| `GET` | `/api/knowledge/match` | Public | Evaluate local retriever scoring directly |
| `POST` | `/api/knowledge/add` / `update` / `delete` | Admin Token | Mutate FAQ store atomically without recompiling |

---

## Known Limitations & Roadmap

- **Cloud Demo Constraints (Vercel):** Runs in `STATELESS_MODE=1` (browser-local history only for cross-visitor privacy, read-only FAQ store, 3 MB upload cap under Vercel's 4.5 MB request body limit) and scales to zero when idle. Adding external persistence (Postgres/Turso/Redis) and Blob uploads would remove those demo constraints.
- **Further Modular Decomposition:** Core pure functions (`Source/chatbot_core.hpp`) are separated and unit-tested, while HTTP routing (`Source/chatbot.cpp`) and frontend UI (`Source/script.js`) can be further split into per-domain modules cleanly over time.
- **Live Cloud End-to-End Tests:** CI verifies core C++ logic, security primitives, atomic writes, and zero-warning server builds offline; live Groq API HTTP integration relies on external credentials.

---

## Live Links & Author

- **Live Demo:** [https://cpp-chatbot.vercel.app](https://cpp-chatbot.vercel.app)
- **College Portal (RAG Source):** [https://creativecollege.in](https://creativecollege.in)
- **Developer:** Asutosh Sahu (Creative Techno College, Angul — UG: Utkal University | PG MBA/MCA: BPUT, Bhubaneswar)

---

## Security & License

- See [SECURITY.md](SECURITY.md) for the complete threat model and secret management rules.
- Licensed under the [MIT License](LICENSE).
