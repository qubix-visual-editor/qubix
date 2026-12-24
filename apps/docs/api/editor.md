---
title: "@qubix-editor/editor/editor"
description: API reference for createEditorFromCatalog and registerListSearchAdapter — the main entry point for embedding the Qubix visual editor.
---

# @qubix-editor/editor/editor

Editor UI factory and list search adapter registration.

## Functions

| Export | Description |
| --- | --- |
| `createEditorFromCatalog(params)` | Returns `{ renderEditor, validateConfig }` |
| `registerListSearchAdapter(adapter)` | Register a global list search adapter |
| `LIST_SEARCH_REFRESH_CONTEXT` | Constant `"refresh"` — special search context that forces a reload |
| `EditableRichText` | TipTap canvas editor for `type: "richText"` (used automatically by `createEditorFromCatalog`) |

## createEditorFromCatalog

```tsx
import { createEditorFromCatalog } from "@qubix-editor/editor/editor";

const { renderEditor, validateConfig } = createEditorFromCatalog({
  catalogGroups,
  actionNames: ["addToCart", "addToWishlist"],
  listSearchAdapters: [npmSearchAdapter],
  providerData: { products: {} },
  templates: appTemplates,
});
```

### Params

| Param | Type | Description |
| --- | --- | --- |
| `catalog` | `QubixNodeCatalogItem[]` | Flat catalog (alternative to `catalogGroups`) |
| `catalogGroups` | `QubixCatalogGroup[]` | Grouped catalog for sidebar sections |
| `listSearchAdapters` | `ListSearchAdapter[]` | External search for list fields |
| `providerData` | `Record<string, unknown>` | Default context data |
| `actionNames` | `string[]` | Action-link names in the editor link picker (`action://…`); authoring only |
| `renderModal` | `(params: RenderModalParams) => ReactNode` | Custom modal host |
| `supportsHeight` | `SupportsHeightFn` | Per-block height resize support |
| `colorPresets` | `readonly string[]` | Color picker presets |
| `templates` | `CatalogTemplate[]` | Template presets shown in the insert menu |

### Returns

| Property | Type | Description |
| --- | --- | --- |
| `renderEditor` | `RenderEditorFromCatalog` | Mount editor UI (async load via `persistence.getConfig`) |
| `validateConfig` | `ValidateConfigFn` | Safe-parse page config |

## renderEditor

```tsx
renderEditor({
  persistence: {
    getConfig: () => fetchPageConfig(pageId),
    uploadFile: async (file) => URL.createObjectURL(file),
    onSaveDraft: (config) => saveDraft(pageId, config),
    onPublish: (config) => publish(pageId, config),
  },
  providerData: { user },
  renderModal: (params) => <ModalHost {...params} />,
  renderLoading: () => <div>Loading…</div>,
  renderError: (error) => <div>{String(error)}</div>,
});
```

`getConfig` may return `null` (treated as an error). The host validates the loaded config before mounting. `uploadFile` is required and must resolve file URLs for editor fields that accept uploads.

Requires `@qubix-editor/editor/editor.css` imported in the host app.

For catalog items with `type: "richText"`, the editor canvas always uses TipTap-backed `EditableRichText` instead of the component you bound for page runtime. Bind public `RichText` (or your own HTML renderer) in the catalog; do not import TipTap on public routes. See [Built-in components — RichText](/guides/built-in-components#richtext).

## Types

| Type | Description |
| --- | --- |
| `CreateEditorFromCatalogParams` | Factory params |
| `PublicEditorRuntimeFromCatalog` | Factory return type |
| `RenderEditorFromCatalog` | Render function type |
| `RenderEditorFromCatalogParams` | Per-render options |
| `EditorPersistence` | `{ getConfig, uploadFile, onSaveDraft?, onPublish? }` |
| `NormalizedEditorPersistence` | Alias of `EditorPersistence` |
| `CatalogTemplate` | Insert-menu template (`id`, `title`, `blocks`, optional `kind`) |
| `RenderModalParams` | Modal host params |
| `SupportsHeightFn` | `(type: string) => boolean` |
| `UploadFileHandler` | `(file: File) => Promise<string>` |
| `ValidateConfigFn` | Validation function type |
| `ValidateConfigInput` | Partial page config input |
| `QubixCatalogGroup` | `{ title, catalog }` |
| `QubixNodeCatalogItem` | Single catalog entry |
| `CreateQubixNodeFromCatalog` | Node factory function type |
| `ListSearchAdapter` | External list search adapter (`key`, `hint?`, `search`, `contexts?`, `mapResultToListItem`, …) |
| `ListSearchAdapterRegistryEntry` | Type-erased adapter for global registry |
| `ListSearchContextOption` | Search context option (`{ id, label }`) for adapter `contexts` |
| `ListSearchParams` | Args passed to adapter `search` |
| `SlotCatalogMetadata` | Slot configuration |

Build templates with `createCatalogTemplates` from [`@qubix-editor/editor/catalog`](/api/catalog). Wire real `action://` handlers on publish via [`renderPage({ actions })`](/guides/page-runtime).

## Guides

- [Editor runtime](/guides/editor-runtime)
- [List search adapters](/guides/list-search-adapters)
- [Modals & modal links](/guides/modals)
- [Getting Started](/overview/getting-started)
