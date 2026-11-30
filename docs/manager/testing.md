# Testing

## Automated tests

```bash
php tests/run.php            # all
php tests/run.php Release    # filter
```

The runner has no dependencies. The tests cover:

- **Release verification:** signature, tampering, unknown and revoked keys, key scope,
  expiry, future dates, replay (lower sequence, and the same sequence with different
  content), product and channel, untrusted hosts, plain HTTP, invalid versions, package
  checksum and signature, and policy, PHP and upgrade-path selection.
- **Path containment:** traversal, absolute paths, symbolic links (including ones pointing
  back inside), NUL bytes and directory-name rules.
- **Archives:** traversal, absolute paths and symbolic-link entries.
- **CSRF:** binding to the account and expiry.
- **Spool authentication:** wrong owner, symbolic links, hard links, oversize and junk.
- **Configuration:** hostile values on disk are rejected.
- **Utilities:** maintenance windows across midnight, atomic JSON writes and secret
  redaction.
- **DirectAdmin data parsing:** plugin allow/deny rules, PHP slot to binary, SSL, sub-domains
  and malformed data.
- **Isolation:** reseller inventory isolation, hostile registries and symlinked registries.
- **Layout and ownership:** never overwriting websites, front-controller verification and
  tamper detection, application never inside the web root (sub-domains included), tree
  removal never following links, registry tampering, foreign domains, and pre-installation
  checks.

PageAtlantic CMS has its own PHPUnit suite for the management CLI's sign-in endpoint
(`tests/Feature/ManagerIntegrationTest.php`): single use, replay, expiry, malformed
tokens, plain HTTP, two-factor accounts, disabled users and paused mail.

## Local end-to-end harness

`tools/dev/` stands in for a DirectAdmin server so the whole plugin can be used in a
browser. It is never shipped, and the plugin only honours it when a `.dev` file exists.

```bash
php tools/dev/setup.php /tmp/pamsys pageatlantic-1.1.0.zip pageatlantic-1.1.1.zip
export PAM_SYSROOT=/tmp/pamsys PAM_DEV_DA_API=http://127.0.0.1:8131 PAM_DEV_WEB=127.0.0.1:8140
php -S 127.0.0.1:8130 -t /tmp/pamsys/release-server &       # signed release server
php -S 127.0.0.1:8131 tools/dev/fake-da-api.php &            # CMD_API_DATABASES against local MariaDB
php -S 127.0.0.1:8132 tools/dev/da-sim.php &                 # DirectAdmin plugin routing
while true; do php bin/pa-worker tick 55; done &              # the worker
# plus Apache + PHP-FPM serving the sandbox homes on 127.0.0.1:8140 (*.test virtual hosts)
```

Open `http://127.0.0.1:8132/login?as=alice`, `?as=res1` or `?as=admin`.

**Verified this way (30 November 2026, PHP 8.5, Apache 2.4 + PHP-FPM, MariaDB):**

- Install with automatic database creation; split layout served correctly; `.env`, the
  manifest and `cli.php` not reachable over the web.
- Release checks and the package cache.
- Health checks and full backups.
- Updates 1.1.0 → 1.1.1 → 1.1.2 through the CMS engine, with pre-update backups and
  history.
- Maintenance on and off.
- Password reset with a generated password.
- One-click sign-in correctly refused for an HTTP-only site.
- Restore of the database part.
- Clone to a staging sub-domain with a new database, new app key, sessions cleared, mail
  paused and noindex.
- Uninstall removing the files and the manager-created database.
- Another account opening a foreign installation ID, a tampered registry pointing at
  another account (UI and download both refused), and a POST without a CSRF token
  (refused).
- Reseller views limited to their own customers; admin inventory, settings, releases and
  audit log; mobile layout.

**Not yet verified:**

- one-click sign-in over real HTTPS (covered by the CMS tests);
- e-mail notifications;
- the plugin self-update;
- the per-account cron dispatch over a full hour;
- anything that depends on the real DirectAdmin binary, `runuser`, file ownership by
  different UIDs, Evolution's menu rendering or Plugin Manager.

## Real DirectAdmin test plan

Do this before production, on a staging DirectAdmin server running Debian 13. Set up:

- two unrelated user accounts, A and B, with several domains each and different PHP
  versions per domain;
- one reseller R who owns A;
- one administrator.

### Functional tests

1. **Plugin install.** Install through Plugin Manager; `scripts/health.sh` passes; the cron
   file exists; the `pa-manager-admin` group contains the administrators.
2. **Menus.** The menu appears under Extra Features (Evolution) at user, reseller and admin
   level, and as hook links in other skins.
3. **CMS install.** Install on a domain, a sub-domain and `/site` under HTTPS. Confirm the
   database and user exist in DirectAdmin MySQL Management with the account's prefix.
4. **Discovery.** Install manually from the ZIP, then scan and register it.
5. **Sign-in.** One-click sign-in works; with 2FA enabled, the code is asked for; a reused
   or expired token is refused.
6. **Updates.** Manual update; automatic update inside the window; failed update rollback
   (publish a package whose migration throws).
7. **Backups and restore.** Back up (all three types), download, restore and delete.
8. **Clone** to a sub-domain.
9. **Site actions.** Password reset, maintenance mode, cache, remove from manager and
   uninstall.
10. **Plugin lifecycle.** Plugin update through the signed updater; plugin removal leaves
    websites working.

### Security tests

- **Cross-account access.** As B, open A's installation IDs, post forms with A's IDs,
  download A's backups, and point B's registry at A's paths. All must be refused.
- **Cross-reseller access.** A reseller who does not own A tries to queue an update for A
  through the spool (`reseller.update` with `account=A`). It must be refused and logged.
- **Privilege escalation.**
  - Spool files with forged content.
  - Symbolic links in the spool.
  - Symbolic links in `~/.pageatlantic-manager`.
  - A symlinked `public_html/<dir>`.
  - Requests as a suspended account or with the plugin denied.
- **Command injection.** Domain names, directories and site names containing shell
  metacharacters. All commands use argument arrays.
- **Directory traversal and symbolic-link escapes.** Directory fields, and archive entries
  in a crafted release.
- **Malicious archives.** A package with an invalid signature, a wrong SHA-256, a replayed
  manifest (lower sequence) and an expired manifest.
- **Sign-in tokens.** Expired and reused tokens.
- **Registry tampering.**
- **CSRF.** POST without a token, with another account's token, or replayed with the same
  nonce.
- **Concurrent updates.** Two updates on one site: the second reports "already running".
- **Failed installation recovery.** Kill the database API mid-install.
- **Backup data exposure.** Request `/storage/backups/…`, `/.env` and `/cli.php` on every
  install type.

Do not enable the plugin for customers until all of these pass.
