# Troubleshooting

| Symptom | Fix |
| --- | --- |
| “PageAtlantic dependencies are missing” | Upload the complete release package including `vendor/`. |
| Blank page or 500 error | Check `storage/logs/pageatlantic-*.log` and `storage/logs/php-errors.log`. Temporarily set `APP_DEBUG=true` only if needed, then turn it off. |
| Every page except the homepage is 404 | `mod_rewrite`/`AllowOverride` is disabled. Enable it or ask your host. |
| Installer asks for a secret | Open `storage/install-token.txt` in your file manager and paste its contents. |
| “The website is temporarily unavailable” | Database unreachable: verify `DB_*` in `.env`. |
| Stuck on the maintenance page | `php scripts/console.php maintenance:off` or delete `storage/maintenance.lock`; also untick maintenance mode in Settings → General. |
| Locked out (lost password) | Use *Forgot password*. Without email: `php scripts/console.php user:reset-password you@example.com`. |
| Lost 2FA device and recovery codes | Another Super Administrator can reset it (Users → user → Reset two-factor), or `php scripts/console.php user:reset-2fa you@example.com`. |
| Emails not arriving | Settings → Email → Send test email; read the error; check `storage/logs/mail-*.log`; add SPF/DKIM. |
| Uploads fail | Increase `upload_max_filesize`/`post_max_size`; check `storage/uploads` is writable; the file type may be blocked for security. |
| Scheduled posts not publishing | Add the cron job and set `CRON_ENABLED=true` (see cron.md). |
| Changes not visible to visitors | Settings → Performance → Clear cache; your CDN/LiteSpeed cache may also need purging. |
| Images missing after moving servers | Copy `storage/uploads`; update `APP_URL`. |
| “Session expired” on forms | The page was open too long; refresh and resubmit. |
| Encrypted settings unreadable after migration | The `APP_KEY` changed. Restore the original key from your old `.env` or backup. |
