# Deploying on cPanel

1. **PHP** — *MultiPHP Manager*: set the domain to PHP 8.3+. *Select PHP Version → Extensions*
   (CloudLinux) or ask your host to enable missing extensions.
2. **Upload** — *File Manager*: upload the release ZIP to your home directory and extract it,
   creating `/home/USER/pageatlantic/`.
3. **Document root**
   - *Addon or sub-domains*: in *Domains*, edit the domain and set its document root to
     `pageatlantic/public`.
   - *Primary domain*: cPanel fixes it to `public_html`. Either ask your host to change it, or
     remove `public_html` and create a symlink `public_html → pageatlantic/public` (via SSH or
     host support), or extract PageAtlantic into `public_html` and use the `.htaccess` fallback.
4. **Database** — *MySQL Database Wizard*: create the database and user, grant *All Privileges*.
5. **SSL** — *SSL/TLS Status → Run AutoSSL*. Then set `FORCE_HTTPS=true` in `.env` after install.
6. **Cron** — *Cron Jobs*: “Once per minute”,
   `/usr/local/bin/php /home/USER/pageatlantic/scripts/cron.php >/dev/null 2>&1`.
   Set `CRON_ENABLED=true` in `.env`.
7. **Email** — *Email Accounts → Connect Devices* shows the SMTP host and port to use.
8. Visit the domain to run the installer.

LiteSpeed servers (common on cPanel hosts) read the same `.htaccess` rules as Apache.
