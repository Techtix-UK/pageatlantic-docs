# Security

PageAtlantic is designed to be secure by default. This page summarises the protections and the
operator's responsibilities.

## Built-in protections

| Area | Protection |
| --- | --- |
| Installation | Ownership secret file, permanent lock, generated secrets, `.env` with `600` permissions |
| Passwords | `password_hash()` (bcrypt/argon), minimum length and predictability checks, rehash on login |
| Sign-in | Rate limiting per email+IP and per IP, generic error messages, constant-time comparisons, session ID regeneration, idle timeout, revocable sessions, remember-me token rotation, new-device email alerts |
| Two-factor | TOTP (RFC 6238) with QR setup, encrypted secrets, replay prevention, single-use hashed recovery codes, optional enforcement |
| Sessions & cookies | `HttpOnly`, `SameSite=Lax`, `Secure` over HTTPS, strict mode, stored outside the web root |
| Requests | CSRF tokens on every authenticated form and API call; signed timing tokens + honeypot + rate limiting on public forms |
| Authorisation | Every route and service method checks permissions on the server; users cannot grant roles or permissions above their own |
| Output | Context-aware escaping in every template (`e()`, `js()`), rich text sanitised with HTML Purifier, link schemes validated |
| Uploads | Extension *and* detected MIME allow-lists, no SVG/HTML/scripts, double-extension blocking, images re-encoded, files stored outside the web root and streamed with `nosniff` and a sandbox CSP |
| Files | `realpath()` confinement for media/theme assets, ZIP entry validation for themes, backups and updates |
| XML | WordPress imports refuse DTDs/entities and use `LIBXML_NONET` |
| Outbound HTTP | SSRF-safe client: http(s) only, public IPs only, DNS pinning, re-validated redirects, size/time limits |
| Headers | CSP with nonces, `X-Frame-Options: SAMEORIGIN`, `frame-ancestors`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS on HTTPS |
| Errors | Generic messages in production; details only in `storage/logs` |
| Audit | Append-only activity log of sign-ins, permission changes, content, settings, backups and updates; no passwords, tokens or form contents are logged |
| Trusted code | Custom HTML, analytics scripts, custom CSS and theme installation require separate sensitive permissions |

## HTTPS

1. Install a certificate (Let's Encrypt via your control panel).
2. Set `APP_URL=https://…` and `FORCE_HTTPS=true` in `.env`.
3. Optionally enable the HTTPS rewrite in `public/.htaccess`.
4. Behind a proxy/CDN that terminates TLS, add its IPs to `TRUSTED_PROXIES`.

## Google sign-in (optional)

Create an OAuth client (Web application) in Google Cloud Console with the redirect URI
`https://your-site/admin/login/google/callback`. Put the client ID and secret in `.env`
(`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) and enable it under **Settings → Security**.
Only existing users can sign in with Google; no accounts are created.

## Operator responsibilities

- Keep PHP, the database server and PageAtlantic updated.
- Only install themes and extensions from trusted developers — they run code on your server.
- Keep backups off-site; protect downloaded full backups (they include encrypted configuration).
- Review the activity log periodically.
