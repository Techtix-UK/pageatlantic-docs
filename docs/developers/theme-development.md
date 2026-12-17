# Theme development

Themes control the public website only; the administration interface is separate. A theme is a
folder in `themes/` — use `themes/atlantic` as a complete, documented example.

```text
themes/my-theme/
├── theme.json            manifest (required)
├── screenshot.png        1200×750 preview (optional)
├── functions.php         runs on every request (hooks, blocks)
├── header.php / footer.php
├── templates/            page.php, home.php, post.php, archive.php, search.php, 404.php, landing.php,
│                         entry.php (content type items; see content-types.md) …
├── partials/             optional fragments for $theme->partial('name')
└── assets/{css,js,images}
```

## theme.json

```json
{
  "name": "My Theme",
  "slug": "my-theme",
  "version": "1.0.0",
  "author": "Agency Ltd",
  "description": "Bespoke theme for Example Ltd.",
  "minimum_cms_version": "1.0.0",
  "templates": {
    "page": { "page": "Standard page", "landing": "Landing page", "home": "Homepage" },
    "post": { "post": "Standard post" }
  },
  "menus": { "primary": "Header menu", "footer": "Footer menu" },
  "assets": { "css": ["css/theme.css"], "js": ["js/theme.js"] },
  "styles": { "color_primary": "#0b2545", "heading_font": "inter" },
  "supports": ["header-cta"]
}
```

`slug` must match the folder name. `styles` sets theme defaults for Global Styles. Assets are
served from `/themes/<slug>/assets/…` (only css, js, images and fonts).

## Templates

Each template receives:

| Variable | Meaning |
| --- | --- |
| `$theme` | `ThemeContext` helper (below) |
| `$content` | Rendered block HTML for the page/post (already safe) |
| `$page` / `$post` | Database row of the current page or post (raw values — escape with `e()`) |
| `$ctx` | Render context (`type`, `title`, `object` …) |
| `$posts`, `$pagination` | Archives and home without a page |
| `$categories`, `$tags`, `$author`, `$related` | Posts |
| `$query`, `$results`, `$total` | Search |

Minimal page template:

```php
<?php $theme->includeHeader(); ?>
<main id="main">
  <h1><?= $theme->title() ?></h1>
  <?= $content ?>
</main>
<?php $theme->includeFooter(); ?>
```

`header.php` must output `<?= $theme->head() ?>` inside `<head>` and `footer.php` must output
`<?= $theme->footerScripts() ?>` before `</body>`; these add SEO tags, styles, structured data
and the consent banner. Templates must render `$content` so the page builder canvas works.

## ThemeContext methods (escaped output unless noted)

`lang()`, `head()`, `bodyClass($extra)`, `footerScripts()`, `siteName()`, `siteDescription()`,
`homeUrl()`, `url($path)`, `asset($path)`, `logo($class)`, `menu($location, $class, $label)`,
`hasMenu($location)`, `search($placeholder)`, `header($key)` / `footer($key)` (raw settings),
`announcement()`, `headerCta()`, `phone()`, `email()`, `socialLinks()`, `copyright()`,
`footerColumns()`, `legalLinks()`, `privacyUrl()`, `termsUrl()`, `title()`, `breadcrumbs()`,
`featuredImage($size)`, `field($key)` (raw custom field value), `setting($key)` (raw),
`themeSetting($key)`, `partial($name, $vars)`, `includeHeader()`, `includeFooter()`.

Global helpers: `e()`, `media_img($id, $size, $attrs)`, `media_url($id, $size)`, `page_url()`,
`post_url()`, `category_url()`, `blog_url()`, `format_date()`, `format_datetime()`.

## Styling blocks

Core block styles live in `/assets/blocks.css` and use CSS custom properties generated from
Global Styles (`--pa-primary`, `--pa-accent`, `--pa-font-heading`, `--pa-radius`,
`--pa-container`, `--pa-section-space`, …). Override any `.pa-*` class in your theme CSS.

## Security

Themes are PHP and run with full privileges. Installing a theme ZIP (Appearance → Themes →
**Add a theme**) requires the *themes.install* permission and an explicit trust confirmation. There is deliberately no
in-browser PHP editor.

## Packaging

Zip the theme folder so the archive contains a single top-level folder named after the slug.
Allowed file types: php, json, css, js, png, jpg, webp, gif, svg, woff/woff2, ico, map, md, txt.
