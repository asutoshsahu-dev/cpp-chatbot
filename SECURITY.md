# Security Policy & Architecture — `cpp-chatbot`

**Developer / Maintainer:** Asutosh Sahu

## Defense-in-Depth Controls

- **Host & DNS-Rebinding Guard (`Source/chatbot.cpp` pre-routing handler):** Locally restricts requests to `localhost`, `127.0.0.1`, `[::1]`, and entries listed in `ALLOWED_HOSTS` (`HTTP 403` on missing/invalid `Host`). Blocks `TRACE` and `TRACK` methods (`HTTP 405`). When `TRUST_PROXY=1` (e.g., behind Vercel), proxy-routed `Host` headers are permitted; only enable `TRUST_PROXY=1` behind a trusted reverse proxy.
- **CSRF & Browser Isolation Headers:** Enforces `Origin` matching on all requests and `Referer` matching on non-`GET`/`HEAD` requests against loopback/configured origins (or the proxy `Host` / `X-Forwarded-Host` when `TRUST_PROXY=1`). Emits single-pass headers: strict CSP (`default-src 'self'`, `script-src 'self'`, `style-src 'self' 'unsafe-inline'`, `img-src 'self' data: blob:`, `connect-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `X-XSS-Protection: 0`, `X-Permitted-Cross-Domain-Policies: none`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
- **Constant-Time Auth & Cryptographic Tokens:** Session tokens are generated with `std::random_device` (128-bit hex, 24-hour expiry, max `100` active sessions) and verified/invalidated via `timingSafeCompare()` (`Source/chatbot_core.hpp`). Default `"admin"` or unset `ADMIN_PASSWORD` automatically rotates to a random 128-bit credential printed to the terminal on startup.
- **Rate Limiting:** Login attempts lock out an IP for `15 min` after `5` failed attempts (`HTTP 429`; stale/expired entries pruned when map exceeds `200`). AI/upload routes (`/api/chat`, `/api/refresh`, `/api/file-read`) enforce `60 req/min/IP` (`HTTP 429` + `Retry-After: 60`; expired windows pruned when map exceeds `500`). Proxy client IP extraction (`X-Real-IP`, `X-Vercel-Forwarded-For`, `X-Forwarded-For`) is active only when `TRUST_PROXY=1`.
- **File Ingestion & DOCX XML Protections:**
  - Uploads are bounded pre-decode and post-decode by `MAX_UPLOAD_BYTES` (default **`15 MiB`** locally, **`3 MiB`** when `VERCEL=1` / `Dockerfile.vercel`; valid range `1024`–`15728640` bytes).
  - Filenames are sanitized with `sanitizeFilename()` against path traversal (`..`, separators, control chars) and Windows reserved device names (`CON`, `PRN`, `AUX`, `NUL`, `COM0`–`COM9`, `LPT0`–`LPT9`).
  - `.docx` archives verify ZIP magic bytes (`PK\x03\x04`) and enforce a `50 MiB` `word/document.xml` limit:
    - **Windows:** PowerShell `.NET ZipFile` with `$xml.XmlResolver = $null` (XXE disabled) and `$entry.Length` check.
    - **Linux (`-DENABLE_LIBZIP`):** In-memory `libzip` reader with streamed `50 MiB` byte cap and custom tag scanner (no external entity/DTD expansion).
- **Stateless Cloud Demo Isolation (`STATELESS_MODE=1`):** Disables disk writes to `chat_history.json`, returns `[]` on `GET /api/history`, and rejects FAQ mutations with `HTTP 403` to prevent cross-visitor data leakage on shared cloud deployments.
- **Crash-Safe Atomic Persistence:** Session and FAQ JSON writes stage to `.tmp` files, flush, close, and swap atomically via `MoveFileExA(..., MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH)` on Windows or `std::rename` on POSIX.
- **Outbound TLS & Error Redaction:** `libcurl` enforces `CURLOPT_SSL_VERIFYPEER=1`, `CURLOPT_SSL_VERIFYHOST=2`, HTTPS-only protocols, and a `10 MiB` response cap; `redactSensitiveData()` strips `gsk_` API keys from Groq error strings.
- **Client-Side XSS Defense:** Markdown and restored `localStorage` HTML pass through locally vendored `DOMPurify v3.4.17` and `safeExternalUrl()` (`http:`/`https:` only), with zero external script CDNs.

## Known Security Gaps Tracked for Future Hardening

- `GET /api/history` is unauthenticated in local stateful mode (`STATELESS_MODE=false`; always returns `[]` in stateless mode).
- Rate-limit maps prune expired entries only (active bursts above threshold could still expand heap memory without LRU eviction).
- XML prompt delimiters (`<uploaded_document_data>`, `<web_search_results>`, `<user_query>`) do not escape matching closing tags inside untrusted content.
- Image uploads rely on file extension allowlisting rather than magic-byte header validation; `.txt` uploads do not validate UTF-8 encoding.
- Windows DOCX size cap checks ZIP header metadata (`$entry.Length`) rather than streamed byte count (Linux `libzip` already enforces streamed counting).
- `ADMIN_PASSWORD` has no minimum length/complexity check and is compared in plaintext against the env var.
- JSON parse error handlers on several admin/history routes return raw `exception.what()`.
- `POST /api/chat` logs raw user prompts to stdout (`std::cout`).

## Secret Hygiene

- Store `GROQ_API_KEY` and `ADMIN_PASSWORD` solely in gitignored `Source/.env` or runtime environment variables.
- Never commit `.env`, `.env.*`, `.vercel/`, or `Source/chat_history.json`.
- Use `git archive --format=zip -o ChatBot_Release.zip HEAD` when sharing a clean ZIP archive.
