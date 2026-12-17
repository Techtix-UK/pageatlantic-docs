# Management CLI (`cli.php`) — contract version 1

`cli.php` in the installation root is a non-interactive command-line interface for hosting
control panels and automation. PageAtlantic Manager (the DirectAdmin plugin) uses it for every
operation it performs on a website, so the CMS stays the single owner of its update, backup and
authentication logic.

```bash
php cli.php <command> [--option=value ...] [--json]
```

- Run it **as the account that owns the installation's files**, with a PHP 8.3+ CLI binary.
  Running it as root is not supported.
- `--json` prints exactly one JSON document on standard output.
- **Secrets are never passed as arguments.** Commands that need them read one JSON object from
  standard input (database passwords, administrator passwords, package signatures).
- Commands that change the installation take an exclusive lock
  (`storage/temporary/manager-cli.lock`); a second one exits with code 6.
- The output never contains database passwords, the application key or password hashes. The
  only secrets ever printed are ones the caller asked for: a generated password
  (`user:reset-password` with `generate`) and a one-time sign-in token (`auth:sso-token`).
  Callers must not log either.

## Output

```json
{ "ok": true,  "contract": 1, "command": "info", "data": { ... } }
{ "ok": false, "contract": 1, "command": "install",
  "error": { "code": "invalid", "exit_code": 4, "message": "..." }, "data": null }
```

| Exit code | `error.code` | Meaning |
| --- | --- | --- |
| 0 | — | Success |
| 1 | `failed`, `update_failed` | The operation failed (details in `message`) |
| 2 | `usage`, `unknown_command` | Bad command or option syntax |
| 3 | `not_installed` | PageAtlantic is not installed in this directory |
| 4 | `invalid`, `requirements` | Input was rejected |
| 5 | `verification_failed` | A package signature or checksum did not verify |
| 6 | `busy` | Another management operation holds the lock |
| 7 | `unavailable` | Not supported by this version (reserved) |
| 8 | `already_installed` | `install` was run on an installed site |

Run `php cli.php contract --json` to discover the contract version and supported commands.
Callers should refuse to run against an installation whose contract they do not know.

## Commands

### `install` (stdin)

```json
{
  "database": { "host": "localhost", "port": 3306, "name": "user_pa1", "user": "user_pa1", "pass": "…", "prefix": "pa_" },
  "site": { "url": "https://example.com", "name": "Example", "description": "", "language": "en-GB", "timezone": "Europe/London" },
  "admin": { "name": "Jane Smith", "email": "jane@example.com", "password": "…" },
  "theme": "atlantic",
  "starter_content": true,
  "installation_id": "optional UUID v4",
  "update": { "public_key": "base64 Ed25519 key", "endpoint": "https://…" },
  "cron_enabled": true
}
```

Refuses to run if the database already has tables with the chosen prefix. Runs migrations, creates the administrator (Super Administrator role), applies the theme, locks
the browser installer and writes `.pageatlantic-installation.json`. Returns
`installation_id`, `admin_user_id` and `admin_url`.

### `info`
Version, installation ID, URL, PHP version, maintenance state, database name/host/user (never the
password), administrators (id, name, email, roles, whether two-factor is on), last backup,
pending migrations, whether the browser installer is locked.

### `health [--network]`
Runs the same checks as **Tools → Site health**. `status` is `healthy`, `attention` or `critical`.
`--network` also probes public URLs for exposed files. Passing checks do not prove a site is secure.

### `migrate`
Runs pending migrations and writes the installation manifest if it is missing.

### `update:check`
Asks the update endpoint configured in `.env` for the latest release. Returns
`{"configured": false}` when no endpoint/key is configured.

### `update:apply` (stdin)
```json
{ "package": "/path/to/pageatlantic-1.0.1.zip", "sha256": "…", "signature": "base64", "public_key": "base64 (optional)" }
```
Verifies the Ed25519 signature of the SHA-256 digest, creates a full pre-update backup, enables
the maintenance lock, swaps application files (content, themes, extensions, `.env` and
`storage/` are never touched), runs migrations, verifies and disables maintenance. On failure
the previous files are restored and `data.pre_update_backup` names the backup to restore the
database from if migrations had started.

### `backup:create --type=database|files|full [--trigger=manual|scheduled|manager|update|uninstall] [--notes=…]`
`files` = media, themes, extensions and encrypted configuration; `full` = database + files.
Returns id, filename, absolute `path`, size, `sha256`, CMS version.

### `backup:list`, `backup:register --file=NAME`
`register` adds a ZIP that was copied into `storage/backups` (e.g. by a control panel) to the
backup list, after checking its manifest.

### `backup:delete --id=N`
Deletes the backup file and its record.

### `backup:restore --id=N --parts=database,media,themes --yes`
Creates a pre-restoration backup, enables the maintenance lock, restores the chosen parts and
rolls the database back automatically if the import fails.

### `auth:sso-token --user=ID [--issued-by=LABEL]`
Issues a one-time sign-in token (32 random bytes, only an HMAC is stored, valid for
60 seconds). The caller must deliver it by **HTTP POST** to `login_url` (`/admin/sso`) with the
form field `token`. The endpoint:

- requires HTTPS;
- consumes the token atomically (a second use, or use after expiry, is refused);
- signs the user in with a fresh session, or — if the account has two-factor authentication —
  sends them to the two-factor prompt. Two-factor is never bypassed;
- records `auth.sso_issued` and `auth.sso` events in the activity log.

### `user:list [--role=admin]`
### `user:reset-password --user=ID` (stdin `{"password":"…"}` or `{"generate":true}`)
Sets the password, signs the account out of every session and cancels outstanding reset and
sign-in tokens. Two-factor settings are left unchanged. A generated password is returned once.

### `maintenance:enable` (optional stdin `{"message":"…","heading":"…"}`), `maintenance:disable [--include-system-lock]`, `maintenance:status`
Signed-in staff can still use the administration area while maintenance is on.
`--include-system-lock` also removes the lock left by an interrupted update or restore.

### `cache:clear [--scope=page,app,assets]`
Clears this installation's full-page cache and internal caches only. PageAtlantic 1.x does not
write generated asset files, so `assets` is reported under `not_applicable`.

### `config:set-url --url=https://example.com[/path]`
### `clone:prepare` (stdin)
Run in a copied installation directory whose `.env` still belongs to the source website:

```json
{ "url": "https://staging.example.com", "database": { "host": "localhost", "name": "…", "user": "…", "pass": "…" },
  "copy_form_submissions": false, "allow_indexing": false, "site_name": "Example (staging)", "installation_id": "UUID" }
```

Copies the source database into the new empty database, generates a new application key and
re-encrypts stored secrets with it, deletes sessions, sign-in tokens, reset tokens and backup
records, removes form submissions unless asked to keep them, **pauses outgoing email**, sets
**noindex**, disables cron-triggered tasks and writes a new installation ID.

### `plugins:list`, `plugins:activate --slug=NAME`, `plugins:deactivate --slug=NAME`, `plugins:safe-mode [--on|--off]`
Plugin commands run without loading any plugin, so they work even when a plugin breaks the
website. Safe mode stops all plugins loading without changing which are active.

## Installation manifest

`.pageatlantic-installation.json` in the installation root (never inside a public directory
listing; the root `.htaccess` refuses dotfiles):

```json
{ "product": "pageatlantic-cms", "installation_id": "UUID v4", "version": "1.0.1",
  "schema_version": 1, "installed_at": "ISO 8601", "updated_at": "ISO 8601" }
```

It never contains credentials. Tools may read it to discover installations without running PHP.
