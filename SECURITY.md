# Security Policy — `cpp-chatbot`

**Maintainer:** Asutosh Sahu · **Scope:** C++17 server (`Source/chatbot.cpp`, `Source/chatbot_core.hpp`), web UI (`Source/`), and Docker/Vercel deployment (`Dockerfile.vercel`).

---

## Security in Plain English

If you just want the quick picture of how this app keeps users and data safe:

- **Your secrets stay on the server:** API keys and admin passwords are never sent to the browser, committed to Git, or printed raw in API errors.
- **No accidental data sharing online:** The public demo (`cpp-chatbot.vercel.app`) runs in **stateless mode** — your chats stay in your own browser, and nobody can edit shared college FAQs.
- **Built-in protection against common web attacks:** The server checks who is making requests, limits rapid retries and wrong passwords, blocks unsafe scripts before rendering HTML, and checks uploaded files before reading them.
- **Files do not break on crashes:** Updates write to a temporary file first and swap it in atomically, so a sudden shutdown cannot corrupt saved FAQs or history.

---

## Defense-in-Depth Controls

| Protection | What Problem It Prevents | How It Is Implemented |
| :--- | :--- | :--- |
| **Host & DNS-Rebinding Guard** | Random websites tricking your browser into calling your local server | Pre-routing filter in `Source/chatbot.cpp` allows only `localhost`, `127.0.0.1`, `[::1]`, and `ALLOWED_HOSTS` locally (`HTTP 403` otherwise). Blocks `TRACE`/`TRACK` (`HTTP 405`). Proxy `Host` values allowed only when `TRUST_PROXY=1` (e.g., Vercel). |
| **CSRF & Browser Isolation** | Cross-site forged actions, clickjacking, and script injection | Validates `Origin` on all requests and `Referer` on non-`GET`/`HEAD` requests. Sends single-pass headers: strict `Content-Security-Policy` (`default-src 'self'`, `script-src 'self'`, `style-src 'self' 'unsafe-inline'`, `img-src 'self' data: blob:`, `connect-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `X-XSS-Protection: 0`, `X-Permitted-Cross-Domain-Policies: none`, `COOP: same-origin`, `CORP: same-origin`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`. |
| **Timing-Safe Admin Auth** | Password-guessing timing attacks and stolen/default passwords | Generates 128-bit hex session tokens with `std::random_device` (24-hour expiry, max `100` active sessions) and checks/revokes them with `timingSafeCompare()`. If `ADMIN_PASSWORD` is blank or `"admin"`, startup generates a random 128-bit password printed to the terminal. |
| **Rate Limiting** | Brute-force login guessing and API spam/cost spikes | Locks out an IP for `15 min` after `5` failed logins (`HTTP 429`; stale entries pruned above `200`). Limits `/api/chat`, `/api/refresh`, and `/api/file-read` to `60 req/min/IP` (`HTTP 429` + `Retry-After: 60`; expired windows pruned above `500`). Forwarded IP headers (`X-Real-IP`, `X-Vercel-Forwarded-For`, `X-Forwarded-For`) are read only when `TRUST_PROXY=1`. |
| **Safe File & DOCX Handling** | Path traversal, huge uploads, zip bombs, and XML (XXE) attacks | Caps uploads pre- and post-decode via `MAX_UPLOAD_BYTES` (`15 MiB` local, `3 MiB` cloud; valid range `1024`–`15728640` bytes). Strips `..`, separators, control chars, and Windows reserved names (`CON`, `PRN`, `AUX`, `NUL`, `COM0`–`9`, `LPT0`–`9`) in `sanitizeFilename()`. Checks ZIP magic bytes (`PK\x03\x04`) and enforces a `50 MiB` cap on `word/document.xml` — Windows uses PowerShell `.NET ZipFile` with `$xml.XmlResolver = $null`; Linux (`-DENABLE_LIBZIP`) uses a streamed `50 MiB` cap with a custom tag scanner (no DTD/entity expansion). |
| **Stateless Cloud Isolation** | Visitors seeing each other's chats or editing shared FAQs | `STATELESS_MODE=1` disables `chat_history.json` writes, returns `[]` from `GET /api/history`, and blocks FAQ mutations with `HTTP 403`. |
| **Crash-Safe Atomic Writes** | Half-written or corrupted JSON after sudden crashes | Writes to `.tmp`, flushes, closes, and swaps atomically using `MoveFileExA(..., MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH)` on Windows or `std::rename` on POSIX. |
| **Outbound TLS & Key Redaction** | Intercepted API calls and leaked Groq keys in errors | `libcurl` enforces `CURLOPT_SSL_VERIFYPEER=1`, `CURLOPT_SSL_VERIFYHOST=2`, HTTPS-only protocols, and a `10 MiB` response cap. `redactSensitiveData()` replaces `gsk_...` API keys with `[REDACTED_API_KEY]`. |
| **Client-Side XSS Defense** | Malicious HTML/links inside AI replies or saved chats | Runs Markdown and restored `localStorage` HTML through locally vendored `DOMPurify v3.4.17` and `safeExternalUrl()` (`http:`/`https:` only), with zero external script CDNs. |

---

## Known Security Gaps (Tracked for Future Hardening)

Listing real limitations openly helps reviewers assess risk accurately:

| Area | Current Gap | Planned Fix |
| :--- | :--- | :--- |
| **Local Chat History** | `GET /api/history` has no login check in local stateful mode *(always returns `[]` in stateless cloud mode)*. | Add optional token protection for local deployments. |
| **Rate-Limit Memory** | Rate-limit maps prune expired entries only; heavy active bursts can grow heap memory. | Add bounded LRU eviction. |
| **Prompt Delimiters** | XML tags (`<uploaded_document_data>`, `<web_search_results>`, `<user_query>`) do not escape matching closing tags in untrusted text. | Escape or randomize delimiter tags before sending prompts. |
| **Upload Content Checks** | Images are checked by extension rather than magic bytes; `.txt` files are not UTF-8 validated. | Verify file headers and sanitize invalid encodings. |
| **Windows DOCX Cap** | Checks ZIP header metadata (`$entry.Length`) rather than streamed byte count *(Linux `libzip` already streams)*. | Count extracted bytes directly while streaming on Windows. |
| **Admin Password Handling** | No minimum complexity rule; compared directly against the plaintext env var. | Enforce minimum length and store salted hashes. |
| **Error Messages & Logs** | Some admin/history routes return raw `exception.what()`; `POST /api/chat` logs raw prompts to stdout (`std::cout`). | Return generic client messages and redact/gate prompt logging. |

---

## Secret Hygiene & Sharing Safely

- Store `GROQ_API_KEY` and `ADMIN_PASSWORD` only in gitignored `Source/.env` or runtime environment variables.
- Never commit `.env`, `.env.*` (except `Source/.env.example`), `.vercel/`, `Source/chat_history.json`, or `Sample File & Report/`.
- Only set `TRUST_PROXY=1` when running behind a trusted reverse proxy (such as Vercel).
- Use `git archive --format=zip -o ChatBot_Release.zip HEAD` whenever sharing a clean, secret-free source ZIP.

## Reporting a Vulnerability

If you spot a security issue, please avoid posting live secrets or exploit payloads publicly — open a private report via GitHub Security Advisories or contact the maintainer (**Asutosh Sahu**) through [github.com/asutoshsahu-dev/cpp-chatbot](https://github.com/asutoshsahu-dev/cpp-chatbot).
