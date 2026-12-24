# Inline text editing

The editor supports inline plain-text editing on the canvas. Mark editable text nodes with the `data-editable-text` attribute.

## Basic usage

```tsx
<h1 data-editable-text="heading">{heading}</h1>
<p data-editable-text="description">{description}</p>
```

The attribute value must match a **text or textarea field** name in the block's catalog props.

## Supported field types

Inline editing works with:

- `field.text`
- `field.textarea`

Other field types (select, image, link) are edited only in the characteristics sidebar.

## Lists

For text inside list items, use `buildListEditableTextPath`:

```tsx
import { buildListEditableTextPath } from "@qubix-editor/editor/integration";

{navItems.map((item, index) => (
  <a
    key={index}
    data-editable-text={buildListEditableTextPath("navItems", "label", index)}
  >
    {item.label}
  </a>
))}
```

## Parse editable paths

For advanced use cases:

```tsx
import {
  buildListEditableTextPath,
  parseEditableTextPath,
  type ParsedEditableTextProp,
} from "@qubix-editor/editor/integration";
```

## How it works

1. Author clicks editable text on the canvas
2. Editor enters inline edit mode for that prop path
3. Changes update the block's props in page config
4. Component re-renders with the new value

No extra configuration in the catalog — the convention is entirely in the component markup.

For **formatted** HTML (bold, lists, links, tables), use the built-in [RichText](/guides/built-in-components#richtext) block instead of `data-editable-text`. RichText editing on the canvas is TipTap-backed and does not use this attribute.

## CLI-generated blocks

`npx @qubix-editor/cli create block` generates components with `data-editable-text` on heading and description fields by default.

## Related

- [Field schema](/guides/field-schema) — text and textarea fields
- [Catalog & custom blocks](/guides/catalog) — block components
- [Built-in components — RichText](/guides/built-in-components#richtext) — formatted HTML editing
- [@qubix-editor/editor/integration](/api/integration) — inline editing helpers
