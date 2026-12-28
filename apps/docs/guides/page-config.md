# Page config JSON

Pages are stored as JSON documents validated against your catalog. Both the editor and page runtime consume the same shape.

## Top-level shape

```ts
type PageConfig = {
  version: string;
  blocks: QubixNode[];
  modals: Record<string, ModalConfig>;
  vars?: Record<string, string>;
  pageSettings?: { layout?: QubixLayout; seo?: PageSeo };
  createdAt?: string;
  updatedAt?: string;
};
```

| Field | Description |
| --- | --- |
| `version` | Schema version string (e.g. `"1.0.0"`) |
| `blocks` | Root-level block tree |
| `modals` | Named modal overlays keyed by id |
| `vars` | [Page variables](/guides/variables) shared by page and modal blocks. Use <code v-pre>{{name}}</code> in string props. |
| `pageSettings` | Page layout and SEO metadata (`seo.title`, `seo.description`, etc.) |

## Block shape

Each block in the tree:

```ts
type QubixNode = {
  id: string;
  type: string; // catalog type id, e.g. "docHeroSection"
  props: Record<string, unknown>;
  layout: QubixLayout; // always present; `{}` when no layout fields are set
  styles?: QubixStyles;
  attrs?: Attrs;
  layerTitle?: string;
  children?: QubixNode[];
};
```

| Field | Description |
| --- | --- |
| `id` | Unique across the page and all modal blocks |
| `type` | Must match a catalog entry |
| `props` | Validated against the block's field schema |
| `layout` | Padding, max width, alignment (editor sidebar). Always present — use `{}` when empty |
| `styles` | Optional [responsive styles](/api/validation#responsive-styles) |
| `attrs` | Optional block attributes |
| `layerTitle` | Optional name in the Layers panel |
| `children` | Nested blocks for slot containers |

## Layout

Layout values are edited in the characteristics sidebar and applied via `getQubixRootProps()`:

```ts
type QubixLayout = {
  alignment?: DeviceTuple<Layout>;
  paddingTop?: DeviceTuple<string>;
  paddingBottom?: DeviceTuple<string>;
  paddingLeft?: DeviceTuple<string>;
  paddingRight?: DeviceTuple<string>;
  maxWidth?: DeviceTuple<number>;
  height?: DeviceTuple<number>;
  hidden?: DeviceTuple<boolean>;
};
```

Device tuples follow the same contract as prop fields: `[]`, `[value]`, or `[desktop, mobile]`, with optional `null` slots. Clearing the last layout field keeps `layout: {}` on the node (the key is not removed).

`hidden` — hide a block on a device (editor and runtime filter hidden nodes automatically). `height` — explicit block height in pixels; enable per-block height resize in the editor via `supportsHeight` (see [Editor runtime](/guides/editor-runtime)).

## Modals

Modals are separate block trees keyed by id:

```json
{
  "modals": {
    "contact-modal": {
      "title": "Contact us",
      "blocks": [
        { "id": "m1", "type": "text", "layout": {}, "props": { "text": "Contact us" } }
      ]
    }
  }
}
```

Open modals via link props with `modal://{modalId}` hrefs. See [Modals & modal links](/guides/modals).

## Validation

Always validate before render:

```tsx
const result = qubix.validateConfig(unknownInput);
if (result.success) {
  <qubix.Page config={result.data} onChange={setPageConfig}>
    <qubix.Editor />
  </qubix.Page>;
} else {
  console.error(result.error);
}
```

Low-level envelope parse without a catalog factory:

```tsx
import { pageConfigSchema } from "@qubix-editor/editor/validation";

pageConfigSchema.safeParse(input);
```

Catalog-aware validation applies per-block Zod schemas derived from your field definitions.

## Programmatic page config

Build demo or seed pages with catalog factories:

```tsx
import { createQubixNodeFactory } from "@qubix-editor/editor/catalog";

const createQubixNode = createQubixNodeFactory(catalog);

export const demoPageConfig = {
  version: "1.0.0",
  blocks: [
    createQubixNode("docHeroSection"),
    createQubixNode("docFeatureGridSection"),
  ],
  modals: {},
};
```

To mutate stored pages on the server after they exist, use `createEditorCore` and the recipes in [Server-side automation](/guides/server-automation). `createQubixNodeFactory` remains the helper for seed JSON.

## Persistence

Qubix does not include storage. The host owns JSON and may pass persistence handlers for upload, save, and publish:

```tsx
<editor.Provider
  config={pageConfig}
  onChange={setPageConfig}
  persistence={{
    uploadFile: (file) => cms.assets.upload(file).then((a) => a.url),
    onSaveDraft: (config) => cms.pages.saveDraft(pageId, config),
    onPublish: (config) => cms.pages.publish(pageId, config),
  }}
>
  <editor.Controls />
</editor.Provider>
```

When `onSaveDraft` / `onPublish` are set, the editor toolbar shows **Save** and **Publish**. On publish, load the saved config and pass it to `renderPage` on your public site.

## Related

- [Validation & typing](/guides/validation) — typed unions and safe-parse
- [Editor runtime](/guides/editor-runtime) — load config into the editor
- [Page runtime](/guides/page-runtime) — render saved config
- [Server-side automation](/guides/server-automation) — mutate stored JSON on the server
- [@qubix-editor/editor/validation](/api/validation) — page config types and schemas
