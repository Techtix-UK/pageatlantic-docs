# WordPress migration

**Tools → Import → WordPress** imports a standard WordPress export (WXR) file.

## Steps

1. In WordPress: **Tools → Export → All content → Download Export File**.
2. In PageAtlantic upload the `.xml` file. It is analysed first; nothing is imported yet.
3. Review the summary: pages, posts, media, categories, tags, authors, and anything that cannot
   be migrated automatically (plugin post types, page-builder layouts, unknown shortcodes).
4. Choose what to import, map WordPress authors to existing PageAtlantic users, decide whether
   to download media and whether to create redirects from old addresses.
5. Start the import. It runs in small batches (keep the page open); large sites work within
   shared-hosting time limits.
6. Read the report. Items needing attention link straight to the builder.

## What is imported

Pages (with parent/child hierarchy and order), posts, categories (with hierarchy), tags,
publication dates and statuses, slugs, excerpts, featured images, media attachments and images
used in content, Yoast/Rank Math SEO titles and descriptions, and author assignment.

Content conversion: Gutenberg markup and classic-editor content become sanitised rich text;
`[caption]` becomes a figure, `[gallery]` a Gallery block, YouTube/Vimeo/Spotify/SoundCloud
links Video/Audio blocks. Scripts and unsafe markup are removed.

## What is not converted automatically

- Elementor, Divi, WPBakery, Beaver Builder and other page-builder layouts — their text is
  imported but the layout must be rebuilt with PageAtlantic blocks.
- Unknown shortcodes (e.g. `[contact-form-7]`) — kept visibly as text and listed in the report.
- WooCommerce products, custom post types, plugin data, comments, users and passwords.

Nothing is silently discarded: everything skipped is listed in the analysis or the report.

## Safety

- XML is parsed with external entities and DTDs disabled; files with a DOCTYPE are refused.
- Media is downloaded only over http(s) from public addresses (internal/private network
  addresses are blocked), with redirects re-validated and file size/type limits enforced.
  The old site must still be online for media download.
- Each item is recorded by its WordPress ID, so re-running an import never duplicates content.

## Redirects

With *Create 301 redirects* enabled, old permalinks such as `/2024/05/my-post/` redirect to
`/blog/my-post`, preserving search rankings. Review them under **SEO → Redirects**.
