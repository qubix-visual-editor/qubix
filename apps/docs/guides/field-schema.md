# Field schema (field.*)

Block props are defined declaratively with `field.*` builders from `@qubix-editor/editor/schema`. Each field generates:

- A Zod schema for validation
- Default values for new blocks
- Editor sidebar UI (characteristics panel)

## Basic fields

```tsx
import { field, type InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";

export const heroSectionCatalogProps = {
  heading: field.text({ label: "Heading", default: "Welcome" }),
  description: field.textarea({
    label: "Description",
    default: "Build pages visually.",
  }),
  image: field.url({
    accept: ["image/*"],
    label: "Hero image",
    default: "https://example.com/hero.jpg",
  }),
  primaryHref: field.link({ label: "CTA URL", default: { href: "#" } }),
  showBadge: field.boolean({ label: "Show badge", default: true }),
  columns: field.select({
    label: "Columns",
    options: [
      { value: "2", label: "2 columns" },
      { value: "3", label: "3 columns" },
    ],
    default: "3",
  }),
} as const;

export type HeroSectionProps = InferPropsFromFieldDefinitions<typeof heroSectionCatalogProps>;
```

## Available field types

| Builder | Editor control | Typical use |
| --- | --- | --- |
| `field.text` | Auto-height text field | Headings, labels |
| `field.textarea` | Multi-line input with auto height | Descriptions, body copy |
| `field.url` | URL input | External links |
| `field.number` | Number input | Counts, sizes |
| `field.boolean` | Switch | Feature toggles |
| `field.select` | Dropdown | Variants, presets |
| `field.url` + `accept` | URL + image upload | Hero images, icons |
| `field.link` | Link editor | Internal/external hrefs |
| `field.color` | Color picker | Theme accents |
| `field.list` | Repeatable list | Nav items, features |
| `field.unwrapObject` | Nested object | Grouped settings |
| `field.custom` | Custom render | Advanced UI |
| `field.infer` | Wrap existing Zod schema | Bring-your-own schema (no dedicated control) |

## URL field value shape

`field.url` supports two value shapes depending on `trackAspect`:

- `trackAspect: false` (default) -> string URL value
- `trackAspect: true` -> object value `{ url: string, aspect?: string }`

Responsive mode keeps the same rule but stores tuples:

- `[string]` / `[desktopUrl, mobileUrl]` for plain URL values (slots may be `null`; `[]` means cleared)
- `[{ url, aspect? }]` / `[{ url, aspect? }, { url, aspect? }]` when `trackAspect` is enabled

```tsx
const heroSectionCatalogProps = {
  videoUrl: field.url({
    label: "Video URL",
    accept: ["video/*"],
    trackAspect: true,
    default: { url: "https://example.com/video.mp4", aspect: "1920x1080" },
    responsive: false,
  }),
  imageUrl: field.url({
    label: "Image URL",
    accept: ["image/*"],
    trackAspect: true,
    default: { url: "https://example.com/image.jpg", aspect: "896x504" },
    responsive: false,
  }),
} as const;
```

With `trackAspect: true`, the editor loads media metadata and writes `aspect` as `"WIDTHxHEIGHT"` into the same URL value. For `accept: ["video/*"]` it uses video metadata; for images it uses image dimensions.

## Lists

Define item schemas for repeatable fields:

```tsx
import { createSchemaFromFields, field } from "@qubix-editor/editor/schema";

const navItemSchema = createSchemaFromFields({
  label: field.text({ label: "Menu item text", default: "Home" }),
  href: field.link({ label: "Menu item URL", default: { href: "#" } }),
});

export const heroSectionCatalogProps = {
  navItems: field.list({
    label: "Navigation",
    itemSchema: navItemSchema,
    getOptionLabel: (item) => String((item as { label?: string }).label ?? "Link"),
    default: [{ label: "Home", href: { href: "#" } }],
  }),
} as const;
```

Use `createDefaultItem` when a new list row needs dynamic values (for example a product slug from closure). The factory result is merged with per-field defaults:

```tsx
const productSlug = "sneakers";

export const relatedProductsCatalogProps = {
  items: field.list({
    label: "Related",
    itemSchema: createSchemaFromFields({
      title: field.text({ label: "Title", default: "Product" }),
      slug: field.text({ label: "Slug", default: "" }),
    }),
    default: [],
    createDefaultItem: () => ({ slug: productSlug }),
  }),
} as const;
```

## Custom fields

`field.custom` lets you render arbitrary sidebar UI. The `render` callback receives a full block context:

```tsx
aspect: field.custom({
  label: "Aspect ratio",
  schema: z.string(),
  visibility: true,
  render: (ctx) => {
    const value = String(ctx.getProp("aspect") ?? "");
    return (
      <button type="button" onClick={() => ctx.setProp("aspect", "16:9")}>
        {value || "Set aspect"}
      </button>
    );
  },
}),
```

`CustomFieldRenderContext` includes:

| Field | Role |
| --- | --- |
| `block` / `props` / `qubixMode` | Selected block state |
| `getProp` / `setProp` | Read/write block props |
| `changeFrame` | Replace the whole node |
| `uploadFile` | Host `persistence.uploadFile` |
| `createBlock` | Create a catalog node (`createQubixNode`) |

Top-level custom fields need `visibility: true` to appear in the sidebar. Nested under `field.unwrapObject` they show by default. Own labels and controls live inside `render`.

## Responsive props (device tuples)

Pass `responsive: true` on a `field.*` builder (default for number / boolean / select / color / url) so the prop is stored as a `DeviceTuple<T>` in page JSON. The characteristics sidebar then edits desktop/mobile values separately. Internally this is the same flag as schema metadata `deviceTuple`.

```ts
type DeviceTuple<T> =
  | readonly []
  | readonly [T | null]
  | readonly [T | null, T | null];
```

| Shape | Meaning |
| --- | --- |
| `[]` | Cleared / unset |
| `[value]` | Same value on all devices (shared) |
| `[desktop, mobile]` | Per-device; index `0` desktop, index `1` mobile |
| `null` in a slot | Unset for that device |

```tsx
variant: field.select({
  label: "Variant",
  options: ["primary", "muted"],
  default: ["primary"],
  // omit or set responsive: true → DeviceTuple in JSON
}),
fixedLabel: field.text({
  label: "Label",
  default: "Hello",
  responsive: false, // scalar string, not a tuple
}),
```

Clearing a shared `[value]` removes the prop key. Clearing one device in a per-device tuple writes `null` in that slot; when both slots are null the key is removed.

In components, resolve with `getValueForMode()` — empty tuples and null slots return `undefined`:

```tsx
import { getValueForMode, useDevice } from "@qubix-editor/editor/integration";

const device = useDevice();
const variant = getValueForMode(props.variant, device);
```

See [Responsive styling](/guides/responsive-styling) for layout vs content separation.

## Clearing values (optional vs required)

Sidebar clear / reset depends on whether the Zod field is optional:

| Field | How it is defined | On clear |
| --- | --- | --- |
| Optional | No `default`, or wrapped with `z.optional(...)` / `.optional()` | Prop key is **deleted** from JSON |
| Required | Has a `default` (non-optional schema) | Prop is reset to that **`defaultValue`** |

For `field.custom`, pass the same options when clearing:

```tsx
ctx.setProp("aspect", undefined, {
  isOptional: true,
  // or for required: isOptional: false, defaultValue: "16:9"
});
```

## Schema helpers

```tsx
import {
  createSchemaFromFields,
  createSchemaAndDefaultsFromFields,
} from "@qubix-editor/editor/schema";

const itemSchema = createSchemaFromFields({ label: field.text({ default: "" }) });
```

`defineQubixNodes` and `withCatalogComponents` call these internally — you typically only need `field.*` in catalog props.

## Conditional fields

Show a field only when a condition is met:

```tsx
showCta: field.boolean({ label: "Show CTA", default: false }),
ctaLabel: field.text({
  label: "CTA label",
  default: "Learn more",
  when: (ctx) => Boolean(ctx.values.showCta),
}),
```

`when` receives `{ values }` — current prop values for the selected block.

## Select option groups

Group select options into sections in the dropdown:

```tsx
variant: field.select({
  label: "Variant",
  options: ["primary", "secondary", "ghost"] as const,
  optionGroups: [
    { title: "Filled", options: ["primary", "secondary"] },
    { title: "Outline", options: ["ghost"] },
  ],
  default: "primary",
}),
```

## Select display modes

`field.select` supports editor-only UI modes via `display`:

- `"default"` — dropdown (or grouped dropdown with `optionGroups`)
- `"iconToggle"` — segmented icon toggle (`iconVariant: "text" | "block"`)
- `"typographyVariant"` — visual type scale preview (`getOptionPreview` with `style` and/or `className`, optional `getOptionLabel`)

```tsx
variant: field.select({
  label: "Text style",
  options: ["heading", "body", "caption"] as const,
  default: ["body"],
  display: "typographyVariant",
  getOptionLabel: (value) =>
    ({ heading: "Heading", body: "Body", caption: "Caption" })[value],
  // Prefer a CSS class shared with canvas; or `{ style: { fontSize: "1.5rem" } }`.
  getOptionPreview: (value) => ({ className: `app-type-${value}` }),
}),
```

The value in JSON always remains the option token — display helpers only affect the sidebar.

**Do not duplicate font metrics in JS** when you already style the canvas. Built-in `Text` / `RichText` set `data-variant` on `p[data-text]` / `[data-rich-text]` (and TipTap on `.ProseMirror`). Sidebar previews are outside the canvas, so point `getOptionPreview` at a class and group it with those selectors in one CSS rule:

```css
.app-type-heading,
.doc-editor p[data-text][data-variant="heading"],
.doc-editor [data-rich-text][data-variant="heading"],
.doc-editor .ProseMirror[data-variant="heading"] {
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.2;
}
```

See [Built-in components — Style](/guides/built-in-components#style) for the full surface table.

## Infer types

Always derive component prop types from the field map:

```tsx
import type { InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";

export type MySectionProps = InferPropsFromFieldDefinitions<typeof mySectionCatalogProps>;
```

### `field.infer`

Wrap an existing Zod schema when you already have a schema and do not need a dedicated sidebar control:

```tsx
import * as z from "zod/mini";
import { field } from "@qubix-editor/editor/schema";

export const myProps = {
  payload: field.infer(z.object({ token: z.string() })),
} as const;
```

Prefer the typed builders (`field.text`, `field.select`, …) when authors should edit the value in the characteristics sidebar.

## Related

- [Catalog & custom blocks](/guides/catalog) — wire fields into the catalog
- [Inline text editing](/guides/inline-editing) — `data-editable-text` convention
- [List search adapters](/guides/list-search-adapters) — external search for list fields
- [@qubix-editor/editor/schema](/api/schema) — `field.*` builders and type inference
