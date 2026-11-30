# Performance and caching

- **Full-page cache** — anonymous `GET` requests for public pages are stored as files in
  `storage/cache/pages` and served without database queries. Signed-in users, visitors with a
  session (e.g. after submitting a form), previews, admin pages, private pages, search results
  and POST requests are never cached. Any change to content, menus, media, forms, redirects,
  themes, styles or settings invalidates the whole cache automatically. Clear it manually under
  **Settings → Performance**.
- **Browser caching** — media and theme assets are sent with long-lived `Cache-Control`;
  compiled assets include a version query string.
- **Images** — resized to the configured maximum, metadata stripped, responsive `srcset`
  (320/768/1600 px) and WebP derivatives via `<picture>`, lazy-loading with explicit
  width/height to avoid layout shift.
- **Database** — indexes on paths, slugs, statuses and dates; FULLTEXT search indexes.
- **Minimal public JavaScript** — one small progressive-enhancement script.

## LiteSpeed Cache / server caches

PageAtlantic works with LiteSpeed's server cache or a CDN. Cache only responses without the
`pa_session` or `pa_remember` cookies and never `/admin`, `/preview` or `/forms`. Public
responses served from PageAtlantic's own cache carry `X-PageAtlantic-Cache: HIT`.

## PHP

Enable OPcache, use PHP 8.3+, and allow at least 256 MB memory for image processing.
