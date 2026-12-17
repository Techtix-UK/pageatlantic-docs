# Content types

Content types are your own kinds of content next to pages and posts: services, team members,
projects, events, testimonials, properties. Create them under **Content types** (permission
`content_types.manage`; Administrator and Developer by default).

Each type gets:

- its own sidebar item and **Create** menu entry, with the same editor, page builder, revisions,
  scheduling, SEO fields and review workflow as posts;
- addresses: `/{address}/{item}` for each item and `/{address}` for a list of all items;
- a place in website search, the sitemap and `llms.txt` (unless switched off);
- custom fields: choose the type under **Custom fields → Show on**;
- the **Entries list** block, to list items on any page (count, order, cards or list,
  pagination, “View all” link);
- menu links: each type has its own box in **Navigation**.

Items follow the Posts permissions (`posts.view`, `posts.create`, `posts.edit`, `posts.publish`,
`posts.delete`), so Editors manage them and Authors can write them for review.

## Settings

| Setting | Meaning |
| --- | --- |
| One item / several items | Labels used everywhere (“Service” / “Services”). |
| Address | `services` gives `/services/web-design`. Changing it changes every item's address; add redirects if they were shared. |
| Key | Internal name, fixed after creation. Used for theme templates and by plugins. |
| Each item has its own page | Off for things that only appear inside lists (testimonials, logos). |
| Show a list of all items | The page at `/{address}`. A published page with the same address is shown instead, so you can design your own list page with the Entries list block. |
| Include in website search | |
| Order items by | Newest, oldest, title, or the item's order number (set on each item). |

A type with items cannot be deleted; delete the items first (including the trash).

## Themes

Items render with the first template found in the active theme:

1. the template chosen on the item, if any;
2. `templates/entry-{key}.php` (underscores become hyphens: `team_member` → `entry-team-member.php`);
3. `templates/entry.php`;
4. `templates/page.php`.

List pages use `templates/archive-{key}.php`, then `archive.php`. Variables: `$entry` (also
`$post`), `$contentType`, `$content`; list pages get `$posts`, `$pagination`, `$archiveTitle`,
`$archiveDescription`, `$contentType`. Read custom fields with `$theme->field('key')`. Themes may
declare extra item templates under `"templates": { "entry": { … } }` in `theme.json`.

Atlantic 1.0.2 includes `entry.php`. Older copies of Atlantic fall back to `page.php` (no
featured image); go to Appearance → Themes, click **Add a theme**, choose `atlantic-1.0.2.zip` and tick
“Overwrite the installed theme”.

## Plugins

Plugins can register types in code (`$plugin->contentType('event', [...])`, see
[plugins.md](/developers/plugins)). Those types are listed as “Plugin” and are changed by updating the
plugin. If the plugin is deactivated, its items stay in the database but are hidden.

## Export and import

PageAtlantic exports include content types and their items; importing creates any type the
receiving website is missing.
