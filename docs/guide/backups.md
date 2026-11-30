# Backups and restore

**Tools → Backups** creates three kinds of backup, stored as ZIP files in `storage/backups`
(outside the web root, permissions `600`):

| Type | Contains |
| --- | --- |
| Database | All PageAtlantic tables (content, settings, users, submissions) |
| Media | `storage/uploads` (served files and originals) |
| Full | Database, media, themes, extensions, `config/extensions.php` and `.env` (AES-256 encrypted inside the archive with a key derived from `APP_KEY`) |

Each archive has a `manifest.json` with checksums. The archive's SHA-256 is recorded when it is
created; **View** verifies both before anything is restored.

Scheduled backups (daily or weekly) run through cron. Retention keeps the newest *N* manual or
scheduled backups plus the three newest automatic pre-update/pre-restore backups. Large sites:
the database dump is streamed row-by-row and media are added file-by-file to keep memory low.

**Download backups regularly** and store them elsewhere — a backup on the same server does not
protect against losing the server.

## Restoring

1. Open the backup (or upload one under *Upload a backup*). Backups too large to upload can be
   copied into `storage/backups` by FTP and registered with
   `php scripts/console.php backup:register <file.zip>`; restores can also be run with
   `php scripts/console.php backup:restore <id>`.
2. Check the contents and integrity result.
3. Choose what to restore (database, media, themes/extensions), type `RESTORE` and confirm.

PageAtlantic then:

1. creates a pre-restoration backup,
2. enables the maintenance lock,
3. imports the database (only statements produced by the PageAtlantic dump format are accepted),
4. runs any newer migrations so the schema matches this version,
5. restores media/themes,
6. clears caches and lifts maintenance mode.

If the database import fails, the pre-restoration backup is imported automatically.
Restoring the database also restores user accounts, so you may need to sign in again.
Only users with the *Restore backups* permission (Super Administrators by default) can restore.

## Recovering from a failed restore

- If the site shows a maintenance page: `php scripts/console.php maintenance:off` or delete
  `storage/maintenance.lock`.
- Restore the automatic `before restoring …` backup from **Tools → Backups**.
- Without admin access: import `database.sql` from the pre-restoration ZIP with phpMyAdmin.
- Restoring onto a different server: copy the original `APP_KEY` into `.env` first so
  encrypted values (2FA, SMTP password) remain readable.
