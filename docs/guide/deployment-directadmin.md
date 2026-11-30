# Deploying on DirectAdmin

1. **PHP version** — *Account Manager → Domain Setup → (domain) → PHP version*, or the
   *PHP Version Selector*, choose 8.3+. Enable the extensions listed in the README if missing.
2. **Upload** — *File Manager*: upload the release ZIP to `/domains/example.com/` and extract.
   You now have `/domains/example.com/pageatlantic/`.
3. **Document root** — DirectAdmin serves `/domains/example.com/public_html`. Replace it with a
   symlink to PageAtlantic's public folder (via *File Manager → Create symlink*, or ask your host):

   ```text
   public_html  →  /home/USER/domains/example.com/pageatlantic/public
   ```

   Some DirectAdmin versions allow a custom document root under *Domain Setup → Custom HTTPD
   Configuration*; set `DocumentRoot` to `.../pageatlantic/public`.

   If neither is possible, extract PageAtlantic *into* `public_html` and rely on the root
   `.htaccess` fallback (see installation.md).
4. **Database** — *MySQL Management → Create new database*. Note the full database and user
   names (DirectAdmin prefixes them with your username).
5. **SSL** — *SSL Certificates → Free & automatic certificate from Let's Encrypt*, then enable
   *Force SSL with https redirect*.
6. **Cron** — *Advanced Features → Cron Jobs*: every minute,
   `/usr/local/bin/php /home/USER/domains/example.com/pageatlantic/scripts/cron.php`.
   Then set `CRON_ENABLED=true` in `.env`.
7. **Email** — create a mailbox under *E-Mail Manager* and use `mail.example.com`, port 587,
   STARTTLS and the mailbox credentials under **Settings → Email**.
8. Visit the domain to run the installer.
