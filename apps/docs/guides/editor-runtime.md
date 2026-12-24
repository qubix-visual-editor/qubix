---
title: Editor runtime
description: Embed createEditorFromCatalog in your React app. Mount options, editor CSS, validation, catalog setup, and flex host shell patterns.
---

## Editor runtime

`createEditorFromCatalog` from `@qubix-editor/editor/editor` is the main entry point for embedding the visual editor.

## Basic usage

```tsx
import { createEditorFromCatalog } from "@qubix-editor/editor/editor";

const { renderEditor, validateConfig } = createEditorFromCatalog({
  catalogGroups: appQubixNodesCatalogGroups,
  actionNames: ["addToCart", "addToWishlist"],
  templates: appTemplates,
});

const result = validateConfig(pageConfig);

function App() {
  if (!result.success) {
    return null;
  }

  const editor = renderEditor({
    persistence: {
      getConfig: async () => result.data,
      uploadFile: async (file) => URL.createObjectURL(file),
    },
  });

  return <div className="doc-editor">{editor}</div>;
}
```

`renderEditor` loads config via `persistence.getConfig()`, validates it against the catalog, and shows a loading state until the editor is ready.

## Parameters

`createEditorFromCatalog` accepts:

| Param | Required | Description |
| --- | --- | --- |
| `catalog` or `catalogGroups` | Yes (one of) | Block definitions |
| `listSearchAdapters` | No | External search for list fields |
| `providerData` | No | Default context data passed to `QubixProvider` |
| `actionNames` | No | Action-link names shown in editor link picker (`action://...`) |
| `renderModal` | No | Custom modal host renderer |
| `supportsHeight` | No | Per-block height resize support |
| `colorPresets` | No | Color picker presets |
| `templates` | No | Predefined block sets shown in the insert menu (`createCatalogTemplates`) |

Build templates from the catalog so block factories stay typed:

```tsx
import { createCatalogTemplates } from "@qubix-editor/editor/catalog";

const templates = createCatalogTemplates(catalog, [
  {
    id: "hero-section",
    title: "Hero",
    blocks: (create) => [create("docHeroSection", { heading: "Welcome" })],
  },
]);

createEditorFromCatalog({ catalog, templates, actionNames: ["addToCart"] });
```

## renderEditor options

Each `renderEditor` call accepts:

```tsx
renderEditor({
  persistence: {
    getConfig: () => cms.pages.getDraft(pageId).then((r) => r.json),
    uploadFile: (file) => cms.assets.upload(file).then((a) => a.url),
    onSaveDraft: (config) => cms.pages.saveDraft(pageId, config),
    onPublish: (config) => cms.pages.publish(pageId, config),
  },
  providerData: { products: productCatalog },
  renderModal: (params) => <MyModalHost {...params} />,
  renderLoading: () => <div>Loading editor…</div>,
  renderError: (error) => <div>{String(error)}</div>,
});
```

| Option | Description |
| --- | --- |
| `persistence` | Backend integration — load config, upload files, save draft, publish |
| `providerData` | Arbitrary data available via `useQubixContext()` in blocks |
| `renderModal` | Override modal rendering in the host app |
| `renderLoading` | Custom loading UI while `getConfig()` is pending |
| `renderError` | Custom error UI when load or validation fails |

### Runtime actions

Use top-level `actionNames` in `createEditorFromCatalog` to expose selectable action links in the editor link picker (`action://...`). Names are for authoring only — they do not register handlers.

In editor preview, `action://` clicks are intentionally stubbed: the editor shows an alert with the action name and logs the action context. Host `providerData.actions` are not invoked inside the editor.

Wire real handlers on the published page via `renderPage({ actions })` — see [Page runtime](/guides/page-runtime).

```tsx
const runtime = createEditorFromCatalog({
  catalogGroups: appQubixNodesCatalogGroups,
  actionNames: ["addToCart", "addToWishlist"],
});

runtime.renderEditor({ persistence });
```

### EditorPersistence

| Method | Required | Description |
| --- | --- | --- |
| `getConfig` | Yes | Load page config (draft or published) |
| `uploadFile` | Yes | Upload handler for URL/file fields that allow uploads |
| `onSaveDraft` | No | Save draft — shows **Save** in toolbar when set |
| `onPublish` | No | Publish page — shows **Publish** in toolbar when set |

## validateConfig

Returns a safe-parse result:

```tsx
const result = validateConfig(rawJson);

if (result.success) {
  // result.data is typed PageConfig
} else {
  // result.error — Zod validation issues
}
```

Accepts partial input (e.g. from API) and applies defaults from field definitions.

## Catalog groups vs flat catalog

```tsx
// Grouped sidebar
createEditorFromCatalog({ catalogGroups: [{ title: "Basic", catalog }, ...] });

// Flat sidebar
createEditorFromCatalog({ catalog: mergedCatalog });
```

## Host layout

Mount inside a flex shell with bounded height. Import `@qubix-editor/editor/editor.css` at the app entry.

```css
.doc-editor {
  display: flex;
  flex-direction: column;
  height: 100svh;
}

.doc-editor [data-qubix-editor] {
  flex: 1 1 0;
  min-height: 0;
}
```

See [Editor CSS](/installation/editor-css).

## Editor features

The editor runtime includes:

- Block tree with drag-and-drop
- Device preview (mobile / desktop tabs)
- Characteristics sidebar (from `field.*` schemas)
- Inline text editing (`data-editable-text`)
- Layer panel with rename and reorder
- History (undo / redo)
- Save / Publish toolbar controls (when `persistence` callbacks are set)
- Light / dark theme toggle

## Related

- [Page runtime](/guides/page-runtime) — publish path without editor chrome
- [Catalog & custom blocks](/guides/catalog) — `createCatalogTemplates`
- [Locales](/guides/locales) — translate editor chrome (`@qubix-editor/locale`)
- [Provider data & context](/guides/provider-data) — pass data to blocks
- [List search adapters](/guides/list-search-adapters) — external list search
- [@qubix-editor/editor/editor](/api/editor) — `createEditorFromCatalog` API
- [@qubix-editor/editor/catalog](/api/catalog) — `createCatalogTemplates`
