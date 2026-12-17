# Moving content between websites

Use **Tools → Export** and **Tools → Import** to copy content from one PageAtlantic website to
another: from a staging copy to the live site, between clients' sites, or to start a new site
from a template. To copy a whole installation with its users and settings, use a
[backup](backups.md) instead. To move from WordPress, see
[Migrating from WordPress](wordpress-migration.md).

## Export

Choose what to include: pages; posts and content type items (with categories and tags);
categories and tags; navigation menus; reusable blocks; custom field definitions and values;
global styles, header, footer and custom CSS; and form definitions. Content type definitions
are included with posts.

Tick **Include media files used by this content** to download a ZIP containing the images and
files the content uses. Without it you get a JSON file, and image references are removed when it
is imported.

Exports never contain passwords, secrets, SMTP credentials, users or form submissions.

## Import

Upload the `.json` or `.zip` under **Tools → Import → PageAtlantic export**, then choose what
happens to pages and posts that already exist:

| Option | What happens |
| --- | --- |
| **Keep them** (default) | Items imported from the same website before are skipped. Everything else is added; an item whose address is taken gets a new address such as `about-2`. |
| **Overwrite matching items** | Pages, posts, forms and menus with the same address or name are replaced by the imported version. The previous version is kept in each item's revisions. Other content is left alone. |
| **Replace the whole website with the export** | The website becomes a copy of the export: pages, posts, forms, menus, the homepage, header, footer and styles. Pages and posts that are not in the export are moved to the trash (restore them from there if needed). A database backup is taken first; if it cannot be taken, nothing is changed. Type `REPLACE` to confirm. |

With *Keep* and *Overwrite*, imported items are drafts unless you tick **Keep published items
published**. *Replace* keeps each item's status from the export.

Content types used by the export are created if the website does not have them yet. Items of a
type that cannot be created are skipped and listed in the report.

After the import, a report lists what was created, overwritten, moved to the trash and skipped,
with any warnings (for example media that could not be copied).
