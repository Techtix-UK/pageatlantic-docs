# Custom fields

Developers (permission *custom_fields.manage*) create field groups under **Custom fields** and
assign them to pages, posts or specific templates. Editors then see the fields on the page or
post edit screen.

Field types: text, textarea, rich text, number, email, URL, date, select, checkboxes, toggle,
image, file and colour. Each field has a label, unique key, default value, required flag, help
text, validation (min/max, maximum length, regular expression) and display order.

Values are validated on save and stored per page/post.

## Reading values in templates

```php
<?php if ($subtitle = $theme->field('subtitle')): ?>
  <p class="subtitle"><?= e($subtitle) ?></p>
<?php endif; ?>

<?= media_img($theme->field('hero_image'), 'large') ?>

<?php foreach ((array) $theme->field('features', []) as $feature): ?>
  <li><?= e($feature) ?></li>   <!-- checkboxes return an array -->
<?php endforeach; ?>
```

Outside templates: `PageAtlantic\Services\CustomFields::value('key', 'page', $pageId, $default)`.

Values are returned raw (rich text is already sanitised) — always escape text with `e()`.
Repeaters and custom content types are planned for a future release.
