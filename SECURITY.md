# Security Policy & Architecture — `cpp-chatbot`

## Defense-in-Depth Controls

- **Localhost & DNS-Rebinding Guard (`chatbot.cpp` pre-routing handler):** Rejects requests lacking `localhost`, `127.0.0.1`, or `[::1]` in the `Host` header (`HTTP 403`) and blocks `TRACE` / `TRACK` methods (`HTTP 405`).
- **CSRF & Browser Isolation Headers:** Enforces Origin/Referer origin matching against loopback origins, strict CSP (`default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, and `X-Content-Type-Options: nosniff`.
- **Constant-Time Auth & Cryptographic Tokens:** Session tokens are generated with `std::random_device` (128-bit hex) and validated/invalidated via `timingSafeCompare` (`Source/chatbot_core.hpp`). Default `"admin"` or unset `ADMIN_PASSWORD` automatically rotates to a random per-session credential at startup.
- **Memory-Bounded Rate Limiting:** Login attempts (`5` failures / `15 min` lockout, map capped/pruned past `200` IPs) and API calls (`60 req/min`, map pruned past `500` IPs) prevent brute-force guessing and unbounded heap growth.
- **XXE-Disabled & Size-Bounded File Ingestion:** Base64 uploads are bounded to `15 MiB` pre-decode; DOCX XML extraction disables external XML entities (`$xml.XmlResolver = $null`), enforces a `50 MiB` uncompressed `word/document.xml` limit, and sanitizes filenames (`sanitizeFilename`) against path traversal and Windows reserved device names (`CON`, `NUL`, `COM1`–`COM9`, `LPT1`–`LPT9`).
- **Crash-Safe Atomic Persistence:** Session and FAQ JSON writes stage to `.tmp` files and swap atomically via `MoveFileExA(..., MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH)` on Windows or `std::rename` on POSIX.

## Secret Hygiene

- Keep `GROQ_API_KEY` and `ADMIN_PASSWORD` solely in gitignored `Source/.env` or runtime environment variables. Never commit `.env` or conversation logs (`chat_history.json`).
