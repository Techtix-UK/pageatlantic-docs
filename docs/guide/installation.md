# Installation

## 1. Prepare the hosting account

- PHP 8.3 or newer for the domain (DirectAdmin: *PHP Version Selector*; cPanel: *MultiPHP Manager*).
- Required extensions: `pdo_mysql openssl mbstring fileinfo gd curl zip dom xml xmlreader json sodium`
  (`intl` and WebP-enabled GD are recommended).
- An empty MySQL 8.0+ / MariaDB 10.6+ database and a user with all privileges on it.
- An SSL certificate (Let's Encrypt is free in both control panels).

## 2. Upload PageAtlantic

1. Upload `pageatlantic-x.y.z.zip` with the file manager or FTP and extract it. The archive
   contains a `pageatlantic/` folder. Recommended location: **outside** `public_html`, for
   example `/home/USER/pageatlantic`.
2. Point the domain's document root at `/home/USER/pageatlantic/public`
   (see [DirectAdmin](deployment-directadmin.md) or [cPanel](deployment-cpanel.md)).
3. If the document root cannot be changed, extract PageAtlantic directly into `public_html`.
   The root `.htaccess` rewrites every request into `public/`, so nothing outside it
   (`.env`, `config/`, `storage/`, `vendor/`) can be fetched directly; such URLs get
   PageAtlantic's own 404 page. This works but relies on `.htaccess`; moving the document root is safer.

Directory permissions: folders `755`, files `644`. PHP must be able to write to `storage/`
(and its sub-folders) and create `.env` in the PageAtlantic root.

## 3. Run the installer

Open the website address. You are redirected to `/install`.

1. **Welcome / ownership** — PageAtlantic creates `storage/install-token.txt`. Open it in the
   file manager and paste its contents. Until this is done nobody (including someone who finds
   your new site first) can install it. Ten wrong attempts lock the form for 15 minutes.
2. **Requirements** — every required item must pass.
3. **Database** — host (usually `localhost`), port, name, user, password and an optional table
   prefix. The connection and server version are tested before continuing.
4. **Website** — name, description, address, administrator email, language and timezone.
5. **Administrator** — your Super Administrator account (password hashed immediately).
6. **Theme** — choose a theme and optionally create starter pages (Home, About, Services,
   Contact, a draft Privacy Policy, a contact form and menus).

On completion PageAtlantic writes `.env` (permissions `600`) with a random `APP_KEY`, creates
the database tables, writes `storage/installed.lock` and deletes the install token. The
installer is then permanently disabled: `/install` returns 404.

## 4. After installation

- Sign in at `/admin`, enable two-factor authentication under your profile.
- Configure SMTP under **Settings → Email** and send a test email.
- Add the cron job from [cron.md](cron.md).
- Review **Tools → Site health**.

## Recovering from a failed installation

Nothing is locked until the final step succeeds, so you can fix the problem and run the
installer again; existing tables are reused and the administrator account is updated.

If you want to start completely fresh:

1. Delete `.env` and `storage/installed.lock` (if present).
2. Drop all tables with your prefix from the database (phpMyAdmin → select all → Drop).
3. Visit the site again; a new install token is generated.

Error details are written to `storage/logs/pageatlantic-YYYY-MM-DD.log`.
