# `Source/` — Server, Core Logic & Frontend Assets

This directory contains the C++17 HTTP backend, pure retrieval/security core header, frontend SPA assets, vendor dependencies, and Windows batch scripts for **ChatBot Assistant** by **Asutosh Sahu**.

> **Live Demo:** **[https://cpp-chatbot.vercel.app](https://cpp-chatbot.vercel.app)**

## Key Files

- **`chatbot_core.hpp`**: Header-only pure C++17 module (`trim`, `toLower`, `timingSafeCompare`, token-overlap RAG scorer `retrieveRelevantKnowledgeItems`, `base64Decode`, `sanitizeFilename`, `atomicWriteFile`) tested directly by `tests/test_chatbot.cpp`.
- **`chatbot.cpp`**: Multithreaded `cpp-httplib` REST server (`ThreadPool(64)`), pre-routing security filters (single-emission security headers, proxy-aware rate limiting, same-origin CSRF), `libcurl` Groq Vision/LLM client, web grounding fallback, stateless cloud demo mode, and Windows PowerShell / Linux `libzip` DOCX text extractor.
- **`httplib.h` & `json.hpp`**: Header-only HTTP (`v0.69.0`) and JSON (`v3.12.0`) dependencies.
- **`index.html`, `style.css`, `script.js` & `vendor/`**: Vanilla JS + CSS SPA with offline-bundled Marked, Highlight.js, and DOMPurify XSS sanitization.
- **`knowledge.json`**: Deterministic local FAQ knowledge base (297 verified entries synced with `creativecollege.in` and AICTE EoA 2026–27).
- **`build_updated.bat` & `run_updated.bat`**: MSYS2 UCRT64 compilation & launcher scripts for Windows.

## Build & Run

For cross-platform **CMake / CTest** or **MSYS2** setup instructions, see the root [`README.md`](../README.md).
