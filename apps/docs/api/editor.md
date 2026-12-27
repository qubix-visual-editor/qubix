---
title: "@qubix-editor/editor/editor"
description: API reference for createEditorFromCatalog and registerListSearchAdapter — embed the on-page Qubix editor that writes JSON.
---

# @qubix-editor/editor/editor

On-page editor factory. The host owns page JSON. Published pages render separately with [`createRendererFromCatalog`](/api/runtime).

## Functions

| Export | Description |
| --- | --- |
| `createEditorFromCatalog(params)` | Returns `{ Provider, Controls, validateConfig }` |
| `useEditor()` | Hook for the editor UI, its document core and controls |
| `registerListSearchAdapter(adapter)` | Register a global list search adapter |
| `LIST_SEARCH_REFRESH_CONTEXT` | Constant `"refresh"` — special search context that forces a reload |

## createEditorFromCatalog

```tsx
import { createEditorFromCatalog } from "@qubix-editor/editor/editor";

const editor = createEditorFromCatalog({
  catalogGroups,
  actionNames: ["addToCart", "addToWishlist"],
  listSearchAdapters: [npmSearchAdapter],
  templates: appTemplates,
  colorPresets,
});
```

### Params

| Param | Type | Description |
| --- | --- | --- |
| `catalog` | `QubixNodeCatalogItem[]` | Flat catalog (alternative to `catalogGroups`) |
| `catalogGroups` | `QubixCatalogGroup[]` | Grouped catalog for the insert panel |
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
| `Provider` | component | Renders the page with the same catalog renderer and mounts the editing overlay |
| `Controls` | component | Launcher and floating panel |
| `validateConfig` | `ValidateConfigFn` | Safe-parse page config |

## Provider

The host owns JSON and receives validated updates through `onChange`.

```tsx
const [pageConfig, setPageConfig] = useState(initialPageConfig);

<editor.Provider
  config={pageConfig}
  onChange={setPageConfig}
  persistence={{
    uploadFile: async (file) => URL.createObjectURL(file),
    onSaveDraft: saveDraft,
    onPublish: publish,
  }}
  providerData={{ products }}
  actions={runtimeActions}
>
  <editor.Controls placement="top-right" draggable />
</editor.Provider>
```

| Prop | Description |
| --- | --- |
| `config` | Current page JSON |
| `onChange` | Called with the next validated config |
| `persistence.uploadFile` | Optional. Without it, image fields stay URL-only. With it, the field shows a preview and file upload |
| `persistence.onSaveDraft` | Shows Save in the panel |
| `persistence.onPublish` | Shows Publish in the panel |
| `providerData` | Context data for blocks |
| `actions` | Runtime `action://` handlers |
| `mode` | `"desktop"` or `"mobile"` |

`Provider` renders the page with `createRendererFromCatalog`. Overlay styles and built-in Box CSS ship with `@qubix-editor/editor/editor`.

## Controls

`Controls` shows the launcher. Opening it reveals the floating panel.

| Option | Description |
| --- | --- |
| `placement` | `"top-right"` (default) or `"top-left"` |
| `draggable` | Move the panel by its header. Default `true` |
| `styleBlockTypes` | Block types with a Styles tab. Defaults to `["box"]`. Pass `[]` to hide the tabs. |
| `defaultTab` | Initial panel tab (`edit`, `layers`, `components`, `modals`, `variables` or `json`) |
| `collaboration` | Optional collaboration UI. [Try it in the sandbox](/guides/collaboration). |
| `defaultActive` | Start with the panel open |
| `active` / `onActiveChange` | Controlled visibility |

The panel header includes Properties, Layers, Components, Modals, Variables and Page JSON. Use **Variables** to create, rename or delete page variables and find references to undefined variables. Renaming a variable updates its references on the page and in modals.

Clicking a block on the page opens its properties. Use the canvas toolbar to reorder, duplicate or delete blocks.

## useEditor

```tsx
function PageTools() {
  const { editor, core, undo, canUndo } = useEditor();
  return (
    <>
      {editor}
      <button onClick={() => core.saveVariable({ name: "city", value: "Oslo" })}>
        Set city
      </button>
      <button disabled={!canUndo} onClick={undo}>Undo</button>
    </>
  );
}
```

Render this component under `Provider` in place of `Controls`. Each hook owns one [editor core](/api/core) for its lifetime. Closing and reopening the panel preserves the same core and undo history. React releases the session on unmount, so the hook omits `dispose`. Saving uses `persistence.onSaveDraft`.

## Types

| Type | Description |
| --- | --- |
| `CreateEditorFromCatalogParams` | Factory params |
| `CreateEditorFromCatalogResult` | `{ Provider, Controls, validateConfig }` |
| `EditorProviderProps` | Provider props |
| `EditorControlsProps` | Controls options |
| `EditorPersistenceHandlers` | `{ uploadFile?, onSaveDraft?, onPublish? }` |
| `CatalogTemplate` | Insert-menu template |
| `RenderModalParams` | Modal host params shared with the page runtime |
| `UploadFileHandler` | `(file: File) => Promise<string>` |
| `ValidateConfigFn` | Validation function type |
| `ListSearchAdapter` | External list search adapter |

Build templates with `createCatalogTemplates` from [`@qubix-editor/editor/catalog`](/api/catalog). Wire real `action://` handlers on publish via [`renderPage({ actions })`](/guides/page-runtime).

## Guides

- [Editor runtime](/guides/editor-runtime)
- [List search adapters](/guides/list-search-adapters)
- [Getting Started](/overview/getting-started)
