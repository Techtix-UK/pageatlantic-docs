# Configuration

Settings that must not live in the database are stored in `.env` in the PageAtlantic root
(written by the installer, permissions `600`). Never commit or share this file.

| Key | Purpose |
| --- | --- |
| `APP_URL` | Public address, including any subdirectory. Change when moving domains. Visitors who use the other form of the address (with or without `www.`) are redirected to it (see below). |
| `APP_KEY` | Encryption key for 2FA secrets, SMTP password and tokens. Keep a copy: without it encrypted values cannot be read. |
| `APP_DEBUG` | `false` in production. `true` shows error details. |
| `APP_INSTALLED` | Set by the installer. |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_PREFIX` | Database connection. |
| `FORCE_HTTPS` | Redirect HTTP requests to HTTPS. |
| `CRON_ENABLED` | `true` once `scripts/cron.php` runs every minute. |
| `TRUSTED_PROXIES` | Comma-separated proxy IPs (e.g. a load balancer) whose `X-Forwarded-*` headers are trusted. Leave empty otherwise. |
| `SESSION_LIFETIME` | Idle timeout in seconds (default 7200). |
| `REMEMBER_DAYS` | “Keep me signed in” duration (default 30). |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional Google sign-in (see security.md). |
| `UPDATE_ENDPOINT`, `UPDATE_PUBLIC_KEY` | Update service and release signing key (see updates.md). |

Everything else (site name, email, SEO, caching…) is managed in the administration area and
stored in the `settings` table.

## Database

PageAtlantic uses PDO with prepared statements, `utf8mb4` and InnoDB. All timestamps are stored
in UTC and displayed in the timezone chosen under **Settings → General**. The optional table
prefix allows several applications to share one database.

Schema changes are versioned migrations in `database/migrations`; they run automatically during
installation and core updates, or with `php scripts/console.php migrate`.

## www and the bare domain

PageAtlantic treats the host in `APP_URL` as the website's only address. A request for the same
domain with or without `www.` (for example `www.example.com` when `APP_URL` is
`https://example.com`) is redirected there permanently: a 301 redirect for normal page views and
a 308 redirect for form submissions, so posted data is not lost. The path and query string are
kept. Other host names are not redirected.

Point both `example.com` and `www.example.com` at the website in DNS and in your control panel
(add `www` as an alias or pointer), and make sure the SSL certificate covers both names,
otherwise the browser shows a certificate warning before the redirect can happen.
