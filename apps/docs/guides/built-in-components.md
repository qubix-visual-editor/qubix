# Built-in components

React, Vue, Angular and Svelte ship native **Box**, **Text**, **RichText** and **Image** components. Use `builtInCatalog` for all four, or bind them explicitly to customize the mapping. See the [quick start](/overview/getting-started).

## Wiring core blocks

::: code-group

```ts [React]
import { coreQubixNodesCatalog } from "@qubix-editor/react/catalog";
import { Box, Image, RichText, Text } from "@qubix-editor/react/integration";
import { withCatalogComponents } from "@qubix-editor/react/runtime";

const basicCatalog = withCatalogComponents(coreQubixNodesCatalog, {
  box: Box,
  text: Text,
  richText: RichText,
  image: Image,
});
```

```ts [Vue]
import { coreQubixNodesCatalog } from "@qubix-editor/vue/catalog";
import { Box, Image, RichText, Text } from "@qubix-editor/vue/integration";
import { withCatalogComponents } from "@qubix-editor/vue/runtime";

const basicCatalog = withCatalogComponents(coreQubixNodesCatalog, {
  box: Box,
  text: Text,
  richText: RichText,
  image: Image,
});
```

```ts [Svelte]
import { coreQubixNodesCatalog } from "@qubix-editor/svelte/catalog";
import { Box, Image, RichText, Text } from "@qubix-editor/svelte/integration";
import { withCatalogComponents } from "@qubix-editor/svelte/runtime";

const basicCatalog = withCatalogComponents(coreQubixNodesCatalog, {
  box: Box,
  text: Text,
  richText: RichText,
  image: Image,
});
```

```ts [Angular]
import { coreQubixNodesCatalog } from "@qubix-editor/angular/catalog";
import { Box, Image, RichText, Text } from "@qubix-editor/angular/integration";
import { withCatalogComponents } from "@qubix-editor/angular/runtime";

const basicCatalog = withCatalogComponents(coreQubixNodesCatalog, {
  box: Box,
  text: Text,
  richText: RichText,
  image: Image,
});
```

:::

The detailed examples below use the original React API. The same document fields determine layout and content in all four frameworks.

## Box

Layout container with flex/grid support and an optional `link` field. Uses `.qubix-*` classes injected by `@qubix-editor/editor/runtime` and `@qubix-editor/editor/editor`.

```tsx
import { Box, BoxCell } from "@qubix-editor/editor/integration";
```

Box supports nested children and editor layout settings (padding, max width, alignment). Nested blocks are rendered with [`RenderBlockChildren`](/guides/slots#renderblockchildren) with `dropCells` in column, row and grid layouts. Box uses `getCellProps(index)` to apply the layout class and individual flex widths. When `link.href` is set (and not `#`), the layout container renders as an `<a>`. Custom blocks should use `getQubixRootProps()` + SCSS modules instead of copying Box internals.

## Text

Plain text block with alignment props. Built-in `Text` does **not** ship a `variant` field — add one with `withCatalogProps` if you need a type scale. When present, `Text` resolves the device tuple and sets `data-variant` on `p[data-text]`.

```ts
// catalog.ts
import { coreQubixNodesCatalog, withCatalogProps } from "@qubix-editor/editor/catalog";
import { field } from "@qubix-editor/editor/schema";

const appTypographyVariantField = field.select({
  label: "Text style",
  options: ["heading", "body", "caption"] as const,
  default: ["body"],
  display: "typographyVariant",
  getOptionLabel: (value) =>
    ({ heading: "Heading", body: "Body", caption: "Caption" })[value],
  // Sidebar preview class — share the same CSS rules as canvas (see Style below).
  getOptionPreview: (value) => ({ className: `app-type-${value}` }),
});

export const definitions = withCatalogProps(coreQubixNodesCatalog, {
  text: { variant: appTypographyVariantField },
  richText: { variant: appTypographyVariantField },
});
```

```tsx
// runtime.tsx
import { withCatalogComponents } from "@qubix-editor/editor/runtime";
import { Box, Image, RichText, Text } from "@qubix-editor/editor/integration";
import { definitions } from "./catalog";

const catalog = withCatalogComponents(definitions, {
  box: Box, text: Text, richText: RichText, image: Image,
});
```

Style via host CSS on `p[data-text][data-variant="…"]` (and the shared preview class). See [RichText → Style](#style) for the full multi-surface selector pattern used in the sandbox.

Real example: [`textCatalogOverride.ts`](https://github.com/qubix-visual-editor/qubix/blob/HEAD/apps/sandbox/src/features/customBlocks/textCatalogOverride.ts) and wiring in [`index.ts`](https://github.com/qubix-visual-editor/qubix/blob/HEAD/apps/sandbox/src/features/customBlocks/index.ts).

## RichText

Formatted HTML block (`type: "richText"`). Catalog props: `content`, `color`, `textAlign`. Layout works like other core blocks.

### Add

Bind the public `RichText` component with the rest of the core catalog (see [Wiring core blocks](#wiring-core-blocks)).

The catalog component stays the public `RichText` on the canvas. When the author starts editing a `richText` block, the on-page editor mounts a TipTap field over it (lazy-loaded, one active instance). `createRendererFromCatalog` keeps your catalog component — usually the public `RichText`, which renders stored HTML via `dangerouslySetInnerHTML`. Sanitize external HTML before saving it.

Keep TipTap editor code behind `@qubix-editor/editor/editor`. Published routes only need the catalog component.

### Style

`RichText` ships default prose styles for allowed tags (`p`, `h1`–`h3`, lists, tables, links). You do **not** need to reimplement those for a basic look. The editor canvas uses TipTap (`.ProseMirror`) while a rich-text block is being edited, and those defaults stay aligned with the published `RichText` styles.

- **Color / align** — catalog props (`color`, `textAlign`); layout via shared CSS vars from `getQubixRootProps`.
- **`className` / `style`** — apply only to the **root** layout node, not the prose container. To restyle HTML inside the block, use selectors on `[data-rich-text]` (and nested tags), not the catalog `className`.
- **Typography / branding** — add an app `variant` field (same pattern as Text; not in default `richTextCatalogProps`). Built-in `RichText` already accepts optional `variant` and sets `data-variant` on `[data-rich-text]`. TipTap editing uses `.ProseMirror[data-variant]`. You do **not** pass inline styles into the component — host CSS owns the look.

`display: "typographyVariant"` sidebar previews live **outside** the canvas, so canvas-only selectors like `.doc-editor [data-rich-text]…` do not apply there. Use `getOptionPreview: (v) => ({ className: \`app-type-${v}\` })` (or `{ style }`) and put the **same** font metrics on that class and the canvas hooks in one rule:

| Surface | Selector | When |
| --- | --- | --- |
| Sidebar preview | `.app-type-heading` (from `getOptionPreview`) | Characteristics select |
| Text block | `p[data-text][data-variant="heading"]` | Plain text |
| RichText (idle / publish) | `[data-rich-text][data-variant="heading"]` | Runtime + non-editing canvas |
| TipTap editing | `.ProseMirror[data-variant="heading"]` | Active rich-text editor |

```css
/* One declaration block → sidebar preview + Text + RichText + TipTap */
.app-type-heading,
.doc-editor p[data-text][data-variant="heading"],
.doc-editor [data-rich-text][data-variant="heading"],
.doc-editor .ProseMirror[data-variant="heading"] {
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.2;
}

/* Nested tags inside rich text (optional) */
.doc-editor [data-rich-text] h1,
.doc-editor .ProseMirror h1 {
  font-size: 2rem;
}
```

Keep the built-in `RichText` / `Text` or swap a custom published component — as long as publish DOM keeps `data-rich-text` / `data-text` and `data-variant`. The editor mounts TipTap over `type: "richText"` while editing; your public component still renders the block when idle.

Sandbox reference: [`App.css`](https://github.com/qubix-visual-editor/qubix/blob/HEAD/apps/sandbox/src/App.css) and [`textCatalogOverride.ts`](https://github.com/qubix-visual-editor/qubix/blob/HEAD/apps/sandbox/src/features/customBlocks/textCatalogOverride.ts).

Allowed HTML (enforced at write time by `sanitizeRichTextHtml` on editor commit / `patchRichTextInPageConfig`; runtime `RichText` trusts stored content): paragraphs, `h1`–`h3`, `br`, bold/italic/underline, links (`http` / `https` / `mailto` / `modal`), lists, tables. Scripts, event handlers, and higher headings (`h4`+) are stripped or unwrapped before persist.

### Custom props and component

```tsx
const richDefinitions = withCatalogProps(coreQubixNodesCatalog, {
  richText: { variant: appTypographyVariantField },
});
withCatalogComponents(richDefinitions, {
  box: Box, text: Text, richText: RichText, image: Image,
});
```

| Goal | Approach |
| --- | --- |
| Extra fields (`variant`, …) | Add fields with `withCatalogProps` |
| Tune look without a new component | Host CSS on `[data-rich-text]` / `p[data-text]` / `.ProseMirror` + preview `className` (see above) |
| Custom **published** look | Pass your own component as `richText:` in `withCatalogComponents` (keep `data-rich-text` + `data-variant` if you want the same CSS hooks; sanitize HTML yourself if it did not come from the editor write path) |
| Custom **editing** UX | New block `type` via `defineBlock`, `defineCatalog` — TipTap swap is hard-coded only for `"richText"`; a custom published `RichText` does **not** change the canvas editor |

| Export | Use |
| --- | --- |
| `RichText` | Runtime / catalog binding |
| `richTextCatalogProps`, `richTextCatalogMeta`, `richTextPropsSchema`, `defaultRichTextProps` | Extend and register |
| `sanitizeRichTextHtml` | Sanitize HTML before persist when writing outside the editor commit path |

## Image

Image block with src, alt, and aspect ratio.

```tsx
import { Image, imageCatalogProps } from "@qubix-editor/editor/integration";
```

Image fields support responsive src via device tuples when `responsive: true` is set on the field.

## Catalog metadata exports

Each component exports catalog wiring helpers:

| Component | Exports |
| --- | --- |
| Box | `boxCatalogMeta`, `boxCatalogProps`, `boxPropsSchema`, `defaultBoxProps` |
| Text | `textCatalogMeta`, `textCatalogProps`, `textPropsSchema`, `defaultTextProps` |
| RichText | `richTextCatalogMeta`, `richTextCatalogProps`, `richTextPropsSchema`, `defaultRichTextProps` |
| Image | `imageCatalogMeta`, `imageCatalogProps`, `imagePropsSchema`, `defaultImageProps` |

Use these when extending or overriding core block definitions. RichText also exports `sanitizeRichTextHtml`.

## Layout helpers

All block components should use `getQubixRootProps()` for editor layout integration:

```tsx
import { getQubixRootProps } from "@qubix-editor/editor/integration";

const rootProps = getQubixRootProps(layout, { type: "myBlock" });

return <div {...rootProps} className={styles.root}>...</div>;
```

Container blocks that nest other blocks should render children with `RenderBlockChildren` instead of calling `useRenderQubixNode` by hand:

```tsx
import {
  getQubixDropParentProps,
  getQubixRootProps,
  RenderBlockChildren,
} from "@qubix-editor/editor/integration";

const rootProps = getQubixRootProps(layout, { type: "myBlock" });

return (
  <div {...rootProps} className={styles.root}>
    <div {...getQubixDropParentProps("column")}>
      <RenderBlockChildren children={children} dropCells />
    </div>
  </div>
);
```

For labeled slots (tabs, panels), use `useSlotItems` — see [Slots & composition](/guides/slots).

## Related

- [Catalog & custom blocks](/guides/catalog) — register components
- [Slots & composition](/guides/slots) — `RenderBlockChildren`, labeled slots
- [Responsive styling](/guides/responsive-styling) — layout mixins
- [Editor styles](/guides/editor-styles) — overlay chrome and Box CSS
- [Inline text editing](/guides/inline-editing) — plain-text canvas editing (vs RichText)
- [@qubix-editor/editor/integration](/api/integration) — Box, Text, RichText, Image, `RenderBlockChildren`
