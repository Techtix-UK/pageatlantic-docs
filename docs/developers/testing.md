# Testing

## Automated tests

The PHPUnit suite (`tests/`) runs against a disposable MySQL/MariaDB database configured in
`phpunit.xml` (all `pt_` tables in it are dropped at the start of each run). Each test runs in a
transaction that is rolled back.

```bash
composer install
vendor/bin/phpunit
```

Covered: authentication, rate limiting, password reset, two-factor and recovery codes, permission
enforcement and privilege escalation, client page access, page creation, publishing, unpublished
drafts, scheduled publication, revisions, trash, block rendering for every block, block
sanitisation, locked block and locked layout enforcement, builder API, linked reusable blocks,
media upload validation, form validation, spam protection and submission permissions, redirect
handling and loop prevention, cache hits and invalidation, WordPress import (and duplicate
prevention), XXE rejection, backup integrity, update signature verification, installer locking
and ownership, CSRF, stored XSS, SQL injection, path traversal, SSRF, open redirects,
maintenance mode, sitemap, robots.txt and RSS.

## Manual test plan

**Desktop administration** — sign in, enable 2FA, create a page from each starter, edit in the
builder (drag blocks from the library onto the canvas, reorder in Structure, inline-edit text,
undo/redo, device previews, autosave), publish, schedule, restore a revision, upload media,
build a menu with a dropdown, edit global styles with live preview, header/footer, create a
form and test submission, create users of each role and confirm their menus and restrictions.

**Mobile administration** — at 390 px wide: sidebar opens/closes, tables scroll, forms usable,
media upload from the phone camera roll.

**Responsive frontend** — check every block at 1440, 1024, 768 and 390 px; keyboard-only
navigation (Tab through menu and dropdowns, Escape closes); screen reader announces form errors;
images have alt text.

**Shared hosting installation** — fresh DirectAdmin and cPanel accounts: document-root method and
`.htaccess` fallback method; confirm `/.env`, `/storage/logs/` and `/composer.json` return 403/404
(Site health → *Also test public file exposure*).

**SMTP delivery** — test email, password reset, user invitation, form notification and
acknowledgement arrive and are not marked as spam (SPF/DKIM).

**Theme activation** — install a theme ZIP, activate, confirm menus/templates/styles, switch back.

**Website migration** — import a real WordPress export with media; check the report, redirects,
featured images and hierarchy.

**Backup restoration** — create a full backup, change content, restore, verify, then restore the
automatic pre-restoration backup.
