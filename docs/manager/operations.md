# Operating PageAtlantic Manager

## One-click installation

**Install PageAtlantic** asks for:

- protocol, domain or sub-domain, and an optional single directory;
- website name, description, language, timezone, theme and version;
- the administrator's name, email and password;
- the database (automatic, or an existing empty database);
- the automatic-update policy.

**Run checks** shows the pre-installation checks without changing anything:

- domain ownership and the document root;
- whether the destination is free and has no existing website files;
- file permissions and the web server;
- PHP version and extensions for that domain;
- disk space and hosting quota;
- database quota and availability;
- HTTPS (a valid certificate, and `private_html` linked to `public_html`);
- a verified release.

The installation then runs as a background job with live progress:

1. validate;
2. lock the installation;
3. load the manifest;
4. download the package and verify its signature and SHA-256;
5. extract it safely;
6. create the database and user through DirectAdmin;
7. place the application in `~/domains/<domain>/pageatlantic/<id>/` and the front controller,
   `.htaccess` and assets link in the web directory;
8. `cli.php install` (configuration, secrets, migrations, administrator, theme, installer
   lock, manifest);
9. health check;
10. register.

If any step fails, the job removes only what it created: web entries, the application
directory and the new database (through the worker). It puts back anything it set aside,
releases the lock and shows what was cleaned up. Database credentials never appear in
progress messages.

## Discovery

**Scan for installations** reads `.pageatlantic-installation.json` (and the manager's
front-controller marker) in each document root and one directory below it. It reports:

- new installations, which you can register;
- moved installations, which you can re-point;
- missing installations;
- refreshed versions.

Nothing found is executed. After you register a site, the manager reads its details with
`cli.php info`.

## One-click sign-in

**Log in** opens a new tab, which POSTs a single-use, 60-second token to
`https://<site>/admin/sso`. It needs HTTPS with a valid certificate. You sign in as the
mapped administrator (chosen under Security), and an account with two-factor
authentication is still asked for its code. Resellers and administrators cannot use it.

## Updates

Updates are started manually (Updates tab, card menu or "Update eligible") or automatically.
Each update:

1. checks ownership;
2. takes a per-site lock;
3. checks compatibility and PHP;
4. checks storage (300 MB free);
5. retrieves and verifies the manifest and package;
6. takes a snapshot of the application code;
7. runs `cli.php update:apply`, the CMS's own engine, which creates the full pre-update
   backup, turns on the maintenance lock, swaps files, runs migrations and verifies;
8. checks health;
9. clears caches;
10. records the update.

The update preserves pages, posts, media, users, themes, extensions, settings, SMTP
settings, form submissions, secrets and database configuration. Only the application code
paths are replaced.

**On failure:**

1. The website is put into maintenance.
2. The code snapshot and the pre-update database backup are restored together.
3. Health is checked.
4. Maintenance is lifted if the website works.
5. The failure is recorded in the history and the owner is notified.
6. Automatic updates are **paused** for that website until the owner resumes them under
   Settings.

If recovery does not fully work, maintenance stays on and the backups are kept. The job and
the history show the manual recovery steps (see below).

## Automatic updates

| Policy | Installs automatically |
| --- | --- |
| Disabled | nothing |
| Security updates only (default) | the newest release flagged `security_release` |
| Minor and security | the newest release within the same major version |
| All stable updates | the newest compatible stable release |

- **Defaults.** The administrator sets the server default. A reseller can set a default for
  their customers. Customers can choose their own policy if the administrator allows it.
- **Timing.** The worker refreshes release information every `check_interval_hours` (6 by
  default) plus a random delay. Each account's maintenance runs at a minute derived from
  its name, so accounts are spread across the hour. Updates happen only inside the
  maintenance window (UTC; per-site windows are allowed).
- **Concurrency.** At most `concurrency` account tasks run at once across the server.
- **Retries.** Temporary failures, such as an unreachable release server, are retried up to
  `max_retries` times before automatic updates are paused.
- **Never automatic:** beta, alpha and rc releases.

## Backups and restore

- **Backup types.** Database only, website files only (media, themes, extensions, encrypted
  configuration) and full.
- **Storage.** Backups are created by the CMS in the application's `storage/backups/`, which
  is outside the web root. They are downloaded only through the authenticated control panel.
- **Scheduled backups.** Daily, weekly (the default) or monthly full backups. The default is
  to keep 4 scheduled backups and, separately, 3 pre-update backups. Backups count towards
  the account's quota.
- **Restoring** asks you to choose the scope and type RESTORE. It then:
  1. verifies the checksum and free space;
  2. creates a pre-restoration backup and turns on maintenance;
  3. restores the chosen parts, rolling the database back automatically if the import
     fails;
  4. runs migrations and health checks, then lifts maintenance.

**Local backups do not replace off-server backups.** Download important backups, or use
DirectAdmin's own backup system.

## Cloning

Choose a destination domain or sub-domain, an optional directory and a name. You can also
choose whether to copy media and form submissions; submissions are off by default because
they hold visitors' personal data. The clone:

1. creates a dedicated database;
2. copies the application without backups, caches, sessions or logs;
3. runs `cli.php clone:prepare`, which copies the database, generates a new application key
   and re-encrypts stored secrets with it, clears sessions and sign-in and reset tokens,
   pauses outgoing email, sets noindex, disables cron-triggered tasks and gives the copy a
   new installation ID;
4. checks health and registers the copy.

Cloning to another account or another server is not supported in 1.0.

## Maintenance mode, cache, password reset

- **Maintenance mode** shows visitors a 503 page with your message. Signed-in staff keep
  access. Turning it off also clears a maintenance lock left by an interrupted operation.
- **Clear cache** clears the page cache and the application cache for that site only.
  PageAtlantic 1.x writes no generated asset files, so "generated assets" is reported as not
  applicable rather than pretending to clear something.
- **Password reset** works for administrator accounts only. You can generate a password or
  set your own. All sessions are signed out. Two-factor authentication is unchanged.
  Generated passwords are shown once and never stored.

## Remove from manager and uninstall

- **Remove from manager** unregisters the site and changes nothing else. Scan again to
  manage it later.
- **Uninstall** shows exactly what will be removed, lets you take a final backup and keep
  existing backups, and requires you to type the domain. It removes only:
  - the verified web entries and the application directory;
  - the database, if the manager created it.

  It stops if anything cannot be attributed to the installation. It never removes the
  domain, DNS, email or other files.

## Scheduled jobs

`/etc/cron.d/pageatlantic-manager` runs `bin/pa-worker tick` every minute as root. Each tick
handles requests for about 55 seconds (polling every 1.5 seconds) and runs any due work:

| Job | Interval |
| --- | --- |
| Account facts | 5 minutes, and from DirectAdmin user hooks |
| DirectAdmin API check | 6 hours |
| Release check and package cache | `check_interval_hours` + random delay |
| Inventory | 10 minutes |
| Account maintenance: health, security notices, automatic updates, scheduled backups, retention, pruning jobs/logs/temp | hourly per account, as the account |
| Queued admin/reseller updates | continuously, bounded by `concurrency` |
| Cleanup: cache retention, results, admin log retention, queue, plugin backups | daily |

Each worker job's status, start and finish times and last error appear on **Admin →
Overview**. Account tasks are killed after twice `job_timeout_minutes`. Per-site locks
prevent two operations on the same website at the same time.

## Notifications

Notifications appear on the dashboard for:

- installation finished or failed;
- security update available;
- update completed or failed;
- backup failed;
- critical health issue.

Optional email goes to the account's DirectAdmin contact address. Administrators must allow
it and set a sender, and the account must opt in. Messages never contain credentials or
website content.

## Logs

- **Customer activity:** `~/.pageatlantic-manager/logs/audit.jsonl`, shown under Activity.
- **Administrative events:** `/var/lib/pageatlantic-manager/logs/admin-audit.jsonl`, shown
  under Audit log.
- Each event has an ID, time, actor, installation ID, operation, result and redacted details.
- Retention is `logs.retention_days` (90 by default).

## Troubleshooting

| Symptom | Check |
| --- | --- |
| "has not finished reading your hosting account details" | The worker is not running: `cat /etc/cron.d/pageatlantic-manager`, `systemctl status cron`, then `php bin/pa-worker facts` as root |
| "The server did not answer in time" | Same as above; also look for errors in the admin audit log |
| Automatic database creation unavailable | **Admin → Releases and cache → Re-check**; `php bin/pa-worker verify` |
| "Release information is unavailable" | The endpoints are not reachable or not signed by a trusted key; check `trusted-keys.json` and the endpoint URLs |
| "does not provide the management CLI" | The site runs PageAtlantic older than 1.1.0; update it once from its own admin area |
| PHP check fails | Change the domain's PHP version in DirectAdmin; make sure CustomBuild built that version |
| Menu missing | `plugin.conf` has `active=yes`; the account's package allows the plugin |

## Manual recovery

If an automatic rollback was not fully successful:

1. **Keep maintenance mode on.** In the Backups tab, restore the backup named
   `backup-full-…` created "Before update" (database, media and themes).
2. **Restore the code** from the snapshot as the account, then refresh the front
   controller's `.htaccess` by running *Rescan installation*:

   ```bash
   cd ~/domains/<domain>/pageatlantic/<id>
   tar -xzf ~/.pageatlantic-manager/snapshots/<id>/code-<version>-*.tar.gz
   ```

3. **From SSH:** `php cli.php backup:list --json`, then
   `php cli.php backup:restore --id=N --parts=database --yes`, then
   `php cli.php maintenance:disable --include-system-lock`.
