# Production deployment checklist

- [ ] Document root points at `public/` (or the root `.htaccess` fallback is in place and Site health shows no exposed files — use *Also test public file exposure*).
- [ ] HTTPS certificate installed; `APP_URL` starts with `https://`; `FORCE_HTTPS=true`.
- [ ] `APP_DEBUG=false`.
- [ ] `.env` permissions `600` or `640`; a secure copy of `APP_KEY` kept offline.
- [ ] Cron job configured, `CRON_ENABLED=true`, Site health shows a recent run.
- [ ] SMTP configured and a test email received.
- [ ] Two-factor authentication enabled for every administrator; consider **Settings → Security → Require 2FA for privileged accounts**.
- [ ] Search engine indexing enabled (**Settings → General**) when ready to launch.
- [ ] Privacy policy page written and published; consent text on forms reviewed.
- [ ] Scheduled backups enabled; a backup downloaded and stored off-site.
- [ ] Site health has no critical issues.
- [ ] Old site URLs redirected (Tools → Import creates redirects for WordPress sites; otherwise SEO → Redirects).
- [ ] Google Search Console verified (Settings → Scripts & verification) and `sitemap.xml` submitted.
