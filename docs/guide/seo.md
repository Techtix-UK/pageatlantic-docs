# SEO, sitemap and crawlers

## Per page

Every page, post and content type item has an SEO title, meta description, canonical URL
override, “allow search engines to index” and “follow links” switches, and social sharing
(Open Graph) title, description and image. The editor shows a search result preview.

## Site-wide

**SEO → Settings**: search engine indexing on or off for the whole website, the title format
(`{title} | {site}`), default meta description and sharing image, canonical domain, and
organisation details used in structured data (name, type, logo, social profiles, and the
address for a local business).

**SEO → Overview** lists pages and posts without a custom SEO title or meta description,
duplicate titles, items hidden from search engines, broken internal links and images without
alternative text, with a link to fix each one. **SEO → Redirects** manages 301, 302, 307 and 308
redirects (one is offered automatically when a published address changes) and imports or
exports them as CSV.

## Sitemap

`/sitemap.xml` is generated automatically from published pages, posts, content type items and
their list pages, leaving out anything set to “no index” or with its own canonical URL.

## robots.txt and llms.txt

Under **Settings → Robots & llms.txt** (also linked from SEO):

**robots.txt**
- *Generate it for me* (recommended) blocks the admin area, previews, search results and form
  endpoints and links the sitemap. Add your own lines under **Additional rules**.
- **Ask AI training crawlers not to collect this website** disallows the crawlers that gather
  training data for AI models. Search engines and AI search assistants are not affected.
  Well-behaved crawlers respect this; it is not enforced.
- *Write it myself* replaces the whole file. Only valid robots.txt lines are accepted.

**llms.txt** — a Markdown summary at `/llms.txt` that helps AI assistants understand and link to
the website ([llmstxt.org](https://llmstxt.org)).
- *Generate it* builds it from the site name, SEO description and your published pages, posts
  and content type items, and stays up to date. Add **Extra information** such as what you do
  and who you serve.
- *Write it myself*, or *Off* (the address returns “not found”).

While search engine indexing is turned off, robots.txt blocks every crawler and the generated
llms.txt is not published.
