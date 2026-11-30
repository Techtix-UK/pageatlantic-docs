# Users, roles and permissions

PageAtlantic uses role-based access control. Permissions are checked on the server for every
request; hiding a button is never the only protection.

| Role | Level | Summary |
| --- | --- | --- |
| Super Administrator | 100 | Everything, including restores, updates and theme installation |
| Administrator | 80 | Settings, content, media, forms, SEO, navigation, users below their level, backups |
| Developer | 70 | Themes (trusted), global styles, custom CSS, custom HTML blocks, custom fields, technical tools |
| Editor | 50 | Create, edit and publish pages and posts; media; categories and tags |
| Author | 30 | Write and edit own posts; submit for review; upload media |
| Client | 20 | Edit assigned pages within locked layouts; view permitted form submissions |
| Viewer | 10 | Read-only access to content and media |

Rules:

- Users cannot change their own role, and cannot grant roles at or above their own level
  (except Super Administrators).
- A role's permissions can be edited under **Users → Roles and permissions**, but only
  permissions the editor holds themselves can be granted or removed.
- At least one active Super Administrator must always exist.
- Sensitive permissions (custom HTML, scripts, theme installation, backups/restore, updates,
  security settings) are flagged in the matrix.

## Client editing

1. Create a user with the **Client** role (**Users → New user**; an invitation email lets them
   set their own password).
2. On each page they may edit, open **Edit → Client access** and tick their name. Optionally
   allow them to publish without review.
3. Lock the layout (**Lock page layout**) or individual blocks (builder → ⋮ → *Lock block*).

Clients can change text and images, but cannot add, move or delete blocks, change design
settings, edit locked blocks or remove locks. The server enforces this (`ContentGuard`) even if
the browser is manipulated; protected changes are discarded and structural changes rejected.
Without publish rights, their changes are submitted for review and editors are notified.

## Registering permissions in extensions

```php
Hooks::filter('permissions.register', function (array $p) {
    $p['bookings.manage'] = ['Manage bookings', 'Bookings'];
    return $p;
});
```

Run `php scripts/console.php permissions:sync` (or install an update) to store new permissions,
then grant them to roles in the matrix.
