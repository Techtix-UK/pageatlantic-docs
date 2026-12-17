# Plugins

A plugin adds features to PageAtlantic without changing the core: blocks, dashboard screens,
content types, permissions, scheduled tasks, public routes, styles and scripts, and anything
reachable through the [hooks](extensions.md). Install, activate and configure plugins in the
dashboard under **Plugins**: click **Add a plugin** to upload a ZIP. Core updates never change
the `plugins/` folder.

Plugins run PHP with full access to the website. Installing one needs the
`plugins.install` permission (Developer and Super Administrator by default); activating and
configuring needs `plugins.manage` (also Administrator). Packages signed with a PageAtlantic
release key are marked “Signed by PageAtlantic”; other packages install only after ticking
“I trust the developer of this plugin”.

## Folder layout

```text
plugins/my-plugin/
  plugin.json        manifest (required)
  plugin.php         entry file (required; name it in "entry" to change it)
  assets/            files served at /plugins/my-plugin/assets/… while the plugin is active
  views/             templates for $plugin->view()
  migrations/        database migrations, same format as core migrations
  uninstall.php      optional; runs when the plugin is deleted with “Also delete its data”
```

Ship it as a ZIP containing the single `my-plugin/` folder. Allowed file types: php, json, css,
js, images, fonts, md, txt, map, html, csv, xml, po, mo, pot. Hidden files are refused.

## plugin.json

```json
{
  "name": "Bookings",
  "slug": "bookings",
  "version": "1.2.0",
  "description": "Take appointment requests on the website.",
  "author": "Example Ltd",
  "author_url": "https://example.com",
  "requires": "1.4.0",
  "requires_php": "8.3",
  "settings": [
    { "key": "notify", "type": "email", "label": "Send new bookings to" },
    { "key": "slots", "type": "number", "label": "Bookings per hour", "default": 2, "min": 1, "max": 10 },
    { "key": "api_key", "type": "secret", "label": "Calendar API key" }
  ]
}
```

`slug` must match the folder name. Fields in `settings` produce a settings screen
(Plugins → Settings). Types: `text`, `textarea`, `number` (`min`, `max`), `email`, `url`,
`select` (`options` object), `toggle`, `color`, `secret` (stored encrypted). Each may have
`label`, `default`, `help` and `placeholder`.

## The entry file

`plugin.php` runs on every request while the plugin is active and receives `$plugin`
(`PageAtlantic\Plugins\Plugin`):

```php
<?php
/** @var PageAtlantic\Plugins\Plugin $plugin */

use PageAtlantic\Core\Request;
use PageAtlantic\Core\Response;

$plugin->block(new BookingFormBlock());                       // a page builder block
$plugin->permission('bookings.manage', 'Manage bookings', false, ['administrator']);
$plugin->contentType('event', ['singular' => 'Event', 'plural' => 'Events', 'icon' => 'calendar', 'sort' => 'date_asc']);

$plugin->adminPage('bookings', [                              // /admin/plugin/bookings/bookings
    'title' => 'Bookings',
    'icon' => 'calendar',                                     // a Lucide icon bundled with the dashboard
    'permission' => 'bookings.manage',
    'parent' => null,                                         // or 'tools', 'appearance', 'posts', 'forms'
    'handler' => fn (Request $request) => $plugin->view('list', ['rows' => db()->fetchAll('SELECT * FROM {{bookings}} ORDER BY id DESC')]),
]);

$plugin->route('POST', '/hooks/bookings', fn (Request $r) => Response::json(['ok' => true]));
$plugin->task('reminders', 3600, 'Booking reminders', fn () => sendReminders() . ' sent');
$plugin->style('bookings.css');                               // website; pass true as 2nd argument for the dashboard
$plugin->script('bookings.js');

$plugin->on('form.submitted', function (array $form, array $values) { /* … */ });
$plugin->filter('theme.footer_scripts', fn (string $html) => $html . '<!-- … -->');

$plugin->onActivate(fn ($p) => $p->setSetting('installed_at', gmdate('c')));
$plugin->onDeactivate(fn ($p) => null);
```

Other helpers: `$plugin->setting($key)`, `setSetting()`, `secret()`, `setSecret()`,
`path('file')`, `url('asset.css')`, `adminUrl('page')`, `slug()`, `name()`, `version()`.

Dashboard screens are rendered inside the normal dashboard layout. A handler returns HTML (or a
`Response`). Use the dashboard's own classes so screens match: `pa-page-header`,
`pa-page-title`, `pa-card`, `pa-card-header`, `pa-card-title`, `pa-card-body`, `pa-table`,
`pa-field`, `pa-label`, `pa-input`, `pa-help`, `pa-btn-primary`, `pa-btn-secondary`,
`pa-status pa-status-green`. Forms must include `<?= csrf_field() ?>`. Escape output with `e()`.
Arbitrary Tailwind utility classes are not available: the dashboard stylesheet is compiled.

## Database tables

Put migrations in `migrations/` (`2026_01_01_000001_create_bookings.php`):

```php
<?php
use PageAtlantic\Core\Database;

return new class {
    public function up(Database $db): void
    {
        $db->pdo()->exec("CREATE TABLE IF NOT EXISTS {$db->table('bookings')} (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150) NOT NULL, created_at DATETIME NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    }
    public function down(Database $db): void
    {
        $db->pdo()->exec("DROP TABLE IF EXISTS {$db->table('bookings')}");
    }
};
```

Pending migrations run when the plugin is activated, when a new version is uploaded, and on
the first request after the files change by other means (for example FTP). `down()` runs, newest
first, only when the plugin is deleted with “Also delete its data”. Prefix table names with your
slug to avoid clashes.

## Updates

Click **Add a plugin**, choose the new ZIP and tick “Replace the installed copy”. Settings and data are kept, new
migrations run, and the previous files are saved in `storage/backups/plugins` (three copies).

## When a plugin fails

- An exception while loading or activating: the plugin is switched off (or not activated) and
  the error is shown on the Plugins screen. Users with `plugins.manage` get a notification.
- A fatal PHP error raised from a plugin's files: that plugin is switched off at the end of the
  request.
- Errors at other times are logged and shown on the Plugins screen; the plugin stays active.
- **Safe mode** loads no plugins at all without changing which are active: Plugins →
  “Turn on safe mode”, or on the server `php cli.php plugins:safe-mode --on` (`--off` to resume),
  or create an empty file `storage/plugins-safe-mode`.
- `php cli.php plugins:list`, `plugins:activate --slug=…` and `plugins:deactivate --slug=…` also
  work when the website itself is broken: plugin commands run without loading plugins.

## Example

`plugins/whatsapp-button/` ships with PageAtlantic (inactive): a floating WhatsApp button
configured from its settings screen, using a filter and a stylesheet.

## Extensions

The older `extensions/` mechanism (code listed in `config/extensions.php`) still works and is
always loaded; see [extensions.md](extensions.md). New work should be a plugin.
