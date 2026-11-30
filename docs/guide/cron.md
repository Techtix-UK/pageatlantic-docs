# Cron and scheduled tasks

Add one cron job that runs every minute:

```text
* * * * * /usr/local/bin/php /home/USER/pageatlantic/scripts/cron.php >/dev/null 2>&1
```

(Use the PHP 8.3 binary path your host provides, e.g. `/opt/alt/php83/usr/bin/php`.)
Then set `CRON_ENABLED=true` in `.env`. **Tools → Site health** shows when cron last ran.

Tasks:

| Task | Frequency | Work |
| --- | --- | --- |
| Publish scheduled content | every minute | Marks due scheduled pages/posts as published and clears the cache |
| Daily clean-up | daily | Empties old trash, expired form submissions, old logs, rate limits, sessions, temp files |
| Scheduled backups | hourly check | Creates daily/weekly full backups when enabled under Tools → Backups |

Extensions can add tasks with the `scheduler.tasks` filter (see extensions.md).

## Without cron

If `CRON_ENABLED` is false, PageAtlantic runs the light tasks (publishing and clean-up) at most
once a minute during normal visitor requests. Limitations:

- Scheduled content is *never shown early* (visibility always checks the publication time), but
  the status label and cache refresh only happen once someone visits the site.
- Scheduled backups do **not** run (they are too heavy for a visitor request).
- Low-traffic sites may delay clean-up.
