# Block development

Every page-builder block is a PHP class with a schema (fields), a container flag and a
server-side renderer. The editor builds its settings panel from the schema, the sanitizer
validates submitted JSON against it, and visitors receive HTML rendered on the server.

```php
use PageAtlantic\Blocks\Block;
use PageAtlantic\Blocks\RenderContext;

final class NoticeBlock extends Block
{
    public function type(): string { return 'acme/notice'; }   // unique, lowercase
    public function name(): string { return 'Notice'; }
    public function category(): string { return 'content'; }   // layout|content|business|dynamic|developer
    public function icon(): string { return 'info'; }           // a Lucide icon name

    public function fields(): array
    {
        return [
            ['key' => 'title', 'type' => 'text', 'label' => 'Title', 'group' => 'content', 'default' => 'Note', 'editable' => true],
            ['key' => 'tone', 'type' => 'select', 'label' => 'Tone', 'group' => 'design', 'options' => ['info' => 'Info', 'warning' => 'Warning'], 'default' => 'info'],
        ];
    }

    public function render(array $block, RenderContext $ctx): string
    {
        return $this->wrap($block, $ctx,
            '<strong' . $this->editable($ctx, $block, 'title') . '>' . e($this->s($block, 'title')) . '</strong>');
    }
}
```

Register it from a theme's `functions.php` or an extension:

```php
PageAtlantic\Core\Hooks::on('blocks.register', fn ($registry) => $registry->register(new NoticeBlock()));
```

A complete example is in `extensions/example-blocks/extension.php`.

## Field types

`text`, `textarea`, `richtext` (sanitised HTML), `html` (trusted, needs `builder.html`), `number`
(`min`, `max`), `select` (`options`), `toggle`, `color` (design token or hex), `image`, `images`,
`media` (`accept`: video/audio), `url` (safe schemes only), `icon`, `repeater` (`fields`,
`max_items`, `item_label`), `form`, `menu`, `category`, `reusable`.

`group` decides the settings tab: `content` (editable by clients), `design` and `advanced`
(require `builder.design`). Shared design fields (spacing, colours, typography, borders,
background, responsive visibility, CSS classes, anchor) are added automatically; choose which
with `designSupports()`.

## Rules

- Always escape: `e()` for text and attributes, `link_url()`/`safe_url()` for links.
  `richtext` values are already sanitised.
- Use `$this->wrap()` so design settings and canvas selection work.
- Mark inline-editable text with `$this->editable($ctx, $block, 'key')` (plain text only).
- Container blocks return `true` from `acceptsChildren()` and render `$this->renderChildren()`.
  Restrict nesting with `allowedChildren()` / `allowedParents()`.
- Blocks needing trusted permissions return it from `permission()`.
- Never load builder JavaScript on the public site; progressive enhancement only.
