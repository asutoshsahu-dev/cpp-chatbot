# `Source/` — Server, Core Logic & Frontend Assets

This directory contains the C++17 HTTP backend, pure retrieval/security core header, frontend SPA assets, vendor dependencies, and Windows batch scripts for **ChatBot Assistant** by **Asutosh Sahu**.

> **Live Demo:** **[https://cpp-chatbot.vercel.app](https://cpp-chatbot.vercel.app)**

> **Working-Directory Rule:** The compiled server reads `index.html`, `style.css`, `script.js`, `knowledge.json`, `chat_history.json`, `./vendor`, and `.env` from the **current working directory**. Always run the executable from inside this `Source/` folder.

## Key Files

- **`chatbot_core.hpp`**: Header-only pure C++17 module (`HybridRagIndex` — Okapi BM25 + `1024`-dim signed TF-IDF vector search + RRF fusion, `trim`, `toLower`, `timingSafeCompare`, `base64Decode`, `sanitizeFilename`, `atomicWriteFile`) tested by `tests/test_chatbot.cpp` (`7` suites) and benchmarked by `tests/eval_rag.cpp`.
- **`chatbot.cpp`**: Multithreaded `cpp-httplib` REST server (`ThreadPool(64)`), pre-routing security filters (single-emission security headers, proxy-aware rate limiting, same-origin CSRF), `libcurl` Groq Vision/LLM client (`openai/gpt-oss-120b` and `qwen/qwen3.8-27b`), DuckDuckGo/Wikipedia web grounding fallback, stateless cloud demo mode, and Windows PowerShell / Linux `libzip` DOCX text extractor.
- **`httplib.h` & `json.hpp`**: Header-only HTTP (`v0.69.0`) and JSON (`v3.12.0`) dependencies.
- **`index.html`, `style.css`, `script.js` & `vendor/`**: Vanilla JS + CSS SPA with offline-bundled Marked (`v18.1.3`), Highlight.js (`v11.12.0`), and DOMPurify (`v3.4.17`) XSS sanitization.
- **`knowledge.json`**: Deterministic local FAQ knowledge base (297 verified entries synced with `creativecollege.in` and AICTE EoA 2026–27).
- **`.env.example`**: Template for local `.env` (`GROQ_API_KEY`, `ADMIN_PASSWORD`; you may also add `PORT=8080`). Copy to `.env` before enabling cloud AI.
- **`.gitignore`**: Keeps runtime-generated `chat_history.json`, `.env*` (except `.env.example`), `*.exe`, `*.dll`, `*.bak`, and `*.tmp` out of Git.
- **`build_updated.bat` & `run_updated.bat`**: Windows MSYS2 UCRT64 compilation & launcher scripts (expects MSYS2 at `C:\msys64\ucrt64\bin` and launches `http://127.0.0.1:8080`).

## Build, Run & Redeploy

For fresh-clone setup, prerequisites, **CMake / CTest**, Linux `libzip` manual builds, Docker, **Vercel redeployment**, environment variables, and troubleshooting, see the root [`README.md`](../README.md).
