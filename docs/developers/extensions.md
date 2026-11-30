# Extensions and hooks

PageAtlantic 1.0 supports **trusted** extensions: PHP code you review and enable explicitly.
There is no marketplace or browser upload for extensions.

```text
extensions/my-extension/extension.php
config/extensions.php   →   return ['my-extension'];
```

## Actions

```php
use PageAtlantic\Core\Hooks;

Hooks::on('page.published', function (array $page) { /* … */ });
Hooks::on('page.*', function (string $event, ...$args) { /* wildcard */ });
```

| Event | Arguments |
| --- | --- |
| `page.created`, `page.updated`, `page.published`, `page.scheduled`, `page.unpublished`, `page.trashed`, `page.deleted`, `page.submitted` | page row |
| `post.*` (same as pages) | post row |
| `form.submitted` | form, values, reference |
| `form.updated` | form id |
| `user.created`, `user.logged_in` | user row |
| `media.uploaded`, `media.updated`, `media.deleted` | media id |
| `menu.updated`, `menu.deleted` | menu id |
| `reusable.updated`, `reusable.deleted` | id |
| `theme.activated` | theme slug |
| `styles.updated` | styles |
| `settings.updated` | key |
| `cms.updated` | from version, to version |
| `cms.imported` | source |
| `app.booted` | App |
| `routes.register` | Router (add admin routes before the catch-all public route) |
| `blocks.register` | BlockRegistry |

## Filters

```php
Hooks::filter('theme.head', fn (string $html, array $ctx) => $html . '<meta name="x" content="y">');
```

| Filter | Value |
| --- | --- |
| `content.rendered` | rendered block HTML |
| `theme.html` | full page HTML |
| `theme.head`, `theme.footer_scripts` | head / footer markup |
| `theme.templates`, `theme.menu_locations` | template and menu lists |
| `seo.head`, `seo.structured_data` | SEO markup / JSON-LD graph |
| `menu.html` | rendered menu |
| `form.values` | validated form values before storage |
| `media.allowed_extensions` | upload allow-list (cannot add executable types: they are always blocked) |
| `admin.navigation` | admin menu items |
| `permissions.register` | permission catalogue |
| `scheduler.tasks` | scheduled tasks |
| `page.starters`, `page.starter_document` | page starting layouts |
| `i18n.translate` | interface strings |

## Adding administration routes

```php
Hooks::on('routes.register', function (PageAtlantic\Core\Router $router) {
    $router->group(['prefix' => '/admin/bookings', 'middleware' => ['csrf', 'auth', 'can:bookings.manage']], function ($r) {
        $r->get('/', [MyBookingsController::class, 'index']);
    });
});
Hooks::filter('admin.navigation', function (array $items) {
    $items[] = ['label' => 'Bookings', 'icon' => 'calendar', 'url' => 'bookings', 'perm' => ['bookings.manage']];
    return $items;
});
```

## Scheduled tasks

```php
Hooks::filter('scheduler.tasks', function (array $tasks) {
    $tasks['bookings_reminders'] = ['interval' => 3600, 'label' => 'Booking reminders', 'callback' => fn () => sendReminders() . ' sent'];
    return $tasks;
});
```
