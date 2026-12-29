# Catalog & custom blocks

A catalog lists the block types a page can use. You can assemble it in two ways. Both are valid.

| Need | Path |
| --- | --- |
| Render and edit only in React | Put `component` on `defineBlock` from `@qubix-editor/editor/runtime` |
| Also update the same JSON on the server | Define fields in `@qubix-editor/editor/catalog`, then attach components with `withCatalogComponents` |

Standard fields such as `field.text`, `field.select`, `field.color` and `field.list` work without extra UI. Custom React controls are optional. Call `withCatalogProps` only when you extend an existing definition.

## React-only catalog

If the server does not need Core, keep definitions and components in one place.

```tsx
import { createQubix, defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";
import { field } from "@qubix-editor/editor/schema";

import { Hero } from "./Hero";

const heroProps = {
  title: field.text({ label: "Title", default: "Hello world" }),
  description: field.textarea({ label: "Description", default: "" }),
};

const catalog = defineCatalog([
  defineBlock({
    type: "hero",
    name: "Hero",
    component: Hero,
    props: heroProps,
  }),
]);

export const qubix = createQubix({ catalog });
```

`defineBlock` builds Zod schemas from `field.*` definitions, sets default props, and registers the block in the editor sidebar.

`qubix.Page` renders the page. Mount `qubix.Editor` inside that page for visual editing.

## Block component pattern

`Hero` is a normal React component. Qubix passes the catalog field values as props, plus `layout`. Spread `getQubixRootProps` on the root and mark editable text with `data-editable-text`. The attribute value must match the field name.

```tsx
import { getQubixRootProps } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/validation";

type Props = {
  title: string;
  description: string;
  layout: DeviceLayout;
};

export function Hero({ title, description, layout }: Props) {
  const rootProps = getQubixRootProps(layout, { type: "hero" });

  return (
    <div {...rootProps}>
      <h1 data-editable-text="title">{title}</h1>
      <p data-editable-text="description">{description}</p>
    </div>
  );
}
```

For canvas insertion, mark the parent and each child. See [explicit canvas drop](/guides/slots#explicit-canvas-drop).

```tsx
import {
  getQubixDropParentProps,
  getQubixRootProps,
  RenderBlockChildren,
} from "@qubix-editor/editor/integration";

return (
  <div {...getQubixRootProps(layout, { type: "section" })}>
    <div {...getQubixDropParentProps("column")}>
      <RenderBlockChildren children={children} dropCells />
    </div>
  </div>
);
```

## Split catalog for server Core

If Node.js also needs to insert, update or validate blocks, split definitions from components.

### Shared definitions

Keep this module free of React imports. Both Core and the browser use the same schema and defaults.

```ts
// catalog.ts
import { defineBlock, defineCatalog } from "@qubix-editor/editor/catalog";
import { field } from "@qubix-editor/editor/schema";

const heroProps = {
  title: field.text({ label: "Title", default: "Hello world" }),
  description: field.textarea({ label: "Description", default: "" }),
};

export const catalog = defineCatalog([
  defineBlock({
    type: "hero",
    name: "Hero",
    props: heroProps,
  }),
]);
```

### Core on the server

```ts
// server.ts
import { createEditorCore } from "@qubix-editor/editor/core";
import { catalog } from "./catalog";

const editor = createEditorCore({
  catalog,
  config: { blocks: [] },
});

const hero = editor.insert("hero", {
  title: "Welcome",
});

if ("error" in hero) throw new Error(hero.error.message);

editor.update(hero.id, {
  title: "New title",
});

const page = editor.getConfig();
editor.dispose();
```

Save `page` in your database. Validation is built into Core.

### Attach React components

```tsx
// runtime.tsx
import { createQubix, withCatalogComponents } from "@qubix-editor/editor/runtime";
import { catalog } from "./catalog";
import { Hero } from "./Hero";

const reactCatalog = withCatalogComponents(catalog, {
  hero: Hero,
});

export const qubix = createQubix({ catalog: reactCatalog });
```

Pass saved JSON as the `config` prop of `qubix.Page`. Mount `qubix.Editor` inside that page for visual editing. The second argument of `withCatalogComponents` must provide a component for every `type` in the catalog.

To validate edits on the server, pass the returned JSON as `config` to a new core session. Validate and sanitize untrusted HTML separately. Without `DOMParser`, the built-in rich text sanitizer skips HTML cleanup.

## Built-in blocks

Built-in `box`, `text`, `richText` and `image` already live in `coreQubixNodesCatalog`. Attach the public components when you render in React:

```tsx
import { coreQubixNodesCatalog } from "@qubix-editor/editor/catalog";
import { Box, Image, RichText, Text } from "@qubix-editor/editor/integration";
import { createQubix, withCatalogComponents } from "@qubix-editor/editor/runtime";

const catalog = withCatalogComponents(coreQubixNodesCatalog, {
  box: Box,
  text: Text,
  richText: RichText,
  image: Image,
});

export const qubix = createQubix({ catalog });
```

This works for both catalog paths. The data catalog can also go straight into `createEditorCore`.

## Merge catalogs and types

Combine catalogs after they are in the same form: data catalogs together, or React catalogs together. Later entries win on type collision.

```ts
import {
  coreQubixNodesCatalog,
  mergeQubixNodeCatalogs,
  type InferCatalogBlock,
} from "@qubix-editor/editor/catalog";
import { catalog } from "./catalog";

export const appCatalog = mergeQubixNodeCatalogs(coreQubixNodesCatalog, catalog);
export type AppNode = InferCatalogBlock<typeof appCatalog>;
```

On the server, `appCatalog` then includes `box`, `text`, `richText`, `image` and `hero`. Attach components after the merge:

```tsx
import { withCatalogComponents } from "@qubix-editor/editor/runtime";

export const reactCatalog = withCatalogComponents(appCatalog, {
  box: Box,
  text: Text,
  richText: RichText,
  image: Image,
  hero: Hero,
});
```

For a React-only app, merge the catalogs that already include `component`, and import `mergeQubixNodeCatalogs` from `/runtime`.

`InferCatalogBlock` works on either catalog. Adding a block updates the union automatically.

## Advanced catalog options

These helpers are optional. Use them after the catalog already renders and edits.

### Extend existing definitions

`withCatalogProps` is optional. Use it when you add or replace fields on an existing catalog, for example a `variant` on built-in Text and RichText.

```ts
import {
  coreQubixNodesCatalog,
  withCatalogProps,
} from "@qubix-editor/editor/catalog";
import { field } from "@qubix-editor/editor/schema";

const variant = field.select({
  label: "Typography",
  options: ["heading", "body", "caption"] as const,
  default: ["body"],
});

export const basicCatalog = withCatalogProps(coreQubixNodesCatalog, {
  text: { variant },
  richText: { variant },
});
```

The helper returns a new catalog. Each named field replaces its entire previous definition. All other fields stay in place. Types and validation update automatically.

If a changed block has a custom validator, pass a replacement as the third argument, for example `{ validateSchema: { hero: heroSchema } }`. Pass `{ validateSchema: { hero: null } }` to use the generated schema. Omitting that key or passing `undefined` throws before a session starts.

Then attach components as usual.

### Optional editor chrome and custom fields

`layerIcon`, `getLayerName` and custom field UI are optional.

On the React-only path, pass them to `/runtime` `defineBlock`:

```tsx
defineBlock({
  type: "hero",
  name: "Hero",
  component: Hero,
  props: heroProps,
  layerIcon: <LayoutIcon />,
  getLayerName: ({ props }) => props.title,
});
```

On the split path, pass the same options as the third argument of `withCatalogComponents`:

```tsx
withCatalogComponents(appCatalog, components, {
  hero: {
    layerIcon: <LayoutIcon />,
    getLayerName: ({ props }) => props.title,
  },
});
```

#### Custom fields

Declare `field.custom` in the catalog. Bind the control only in the React module. `/runtime` `defineBlock` does not take `fields`; pass a React catalog back through `withCatalogComponents` when you need a custom control.

```ts
color: field.custom({
  label: "Color",
  schema: z.string(),
  default: "#000000",
}),
```

```tsx
withCatalogComponents(appCatalog, components, {
  hero: {
    fields: {
      color: ({ value, setValue }) => (
        <ColorPicker value={String(value)} onChange={setValue} />
      ),
    },
  },
});
```

Nested fields support dotted paths:

```tsx
fields: {
  color: renderColor,
  "background.image": renderImage,
  "slides.image": renderImage,
}
```

See [Field schema](/guides/field-schema#custom-fields) for the renderer context.

### Catalog groups

Organize the block picker into sections. Groups take React catalogs:

```tsx
import type { QubixCatalogGroup } from "@qubix-editor/editor/runtime";

export const catalogGroups: QubixCatalogGroup<AppNode>[] = [
  { title: "Basic", catalog: basicCatalog },
  { title: "Custom", catalog: customCatalog },
];
```

Pass `catalogGroups` to `createQubix({ catalogGroups })`.

### Templates for the insert menu

Build insert-menu presets with `createCatalogTemplates`, then pass them to `createQubix({ templates })`:

```tsx
import { createCatalogTemplates } from "@qubix-editor/editor/catalog";

export const appTemplates = createCatalogTemplates(catalog, [
  {
    id: "hero-section",
    title: "Hero",
    blocks: (create) => [create("hero", { props: { title: "Welcome" } })],
  },
]);
```

See [Editor runtime](/guides/editor-runtime) and [`createCatalogTemplates` API](/api/catalog#createcatalogtemplates).

### Scaffold with CLI

Generate block boilerplate:

```bash
npx @qubix-editor/cli create block Hero --style scss
```

See [qubix create block](/cli/create-block).

## Migrating from earlier versions

1. Keep `/runtime` `defineBlock` when the definition includes `component`. Move to `/catalog` only if Core must run without React.
2. Move `props` overrides out of `withCatalogComponents`. Call `withCatalogProps` first and supply only the fields you want to add or replace.
3. Move `field.custom.render` into `withCatalogComponents` under `fields` for that block. See [custom fields](/guides/field-schema#custom-fields).

## Related

- [Field schema](/guides/field-schema) — define block props
- [Edit through MCP](/guides/mcp) — optional `ai` notes for an agent in a live room
- [Built-in components](/guides/built-in-components) — Box, Text, RichText, Image
- [Slots & composition](/guides/slots) — nested block containers
- [Editor runtime](/guides/editor-runtime) — pass `templates` and mount the editor
- [Architecture](/overview/architecture) — choose a catalog path
- [@qubix-editor/editor/catalog](/api/catalog) — catalog primitives and `createCatalogTemplates`
