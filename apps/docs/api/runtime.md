# @qubix-editor/editor/runtime

Page renderer, validators, and catalog re-exports.

## Functions

| Export | Description |
| --- | --- |
| `createQubix(options)` | Returns `Page`, `Editor`, `validateConfig` and `createBlock` |
| `createRendererFromCatalog(params)` | Returns `{ renderPage, validateConfig }` |
| `createPageConfigValidatorFromCatalog(params)` | Standalone validator factory |
| `parseModalIdFromHref(href)` | Extract modal id from `modal://` href |
| `parseActionNameFromHref(href)` | Extract action name from `action://` href |

## Catalog re-exports

Everything from `@qubix-editor/editor/catalog` is re-exported:

- `defineBlock`, `defineCatalog`, `withCatalogComponents`, `mergeQubixNodeCatalogs`
- `coreQubixNodesCatalog`, `createQubixNodeFactory`, `createCatalogTemplates`
- All catalog types

Prefer `@qubix-editor/editor/catalog` when defining blocks. Use `@qubix-editor/editor/runtime` when rendering published pages.

## createQubix

Pass `catalog` or `catalogGroups` and optionally `renderModal` and `loadEditorOptions`. The same factory supports public and editable pages. See [the React examples](/guides/editor-runtime) and [what ships in the initial bundle](/guides/editor-runtime#what-ships-in-the-initial-bundle).

| Component | Props |
| --- | --- |
| `qubix.Page` | `config`, `onChange`, `mode`, `providerData`, `actions`, `className`, `children` |
| `qubix.Editor` | `onSave`, `onPublish`, `uploadFile`, `placement`, `draggable`, `active`, `defaultActive`, `onActiveChange`, `defaultTab`, `styleBlockTypes`, `collaboration` |

Without `onChange` the page is read-only. Reflect the emitted object back into `config` to retain undo history. Use `qubix.validateConfig(input)` before rendering external documents and `qubix.createBlock(type, options?)` for typed defaults. Pass only the options you need, for example `qubix.createBlock("box", { children: [qubix.createBlock("text")] })`. The available options are `props`, `layout`, and `children`. `onSave` and `onPublish` receive the current page. `uploadFile(file)` returns a promise for the file URL.

### Block styles

The Properties panel shows Base and Styles for Box by default. Pass a replacement list to enable other block types. An empty list hides the tabs. Saved styles still render on read-only pages.

```tsx
<qubix.Editor styleBlockTypes={["box", "text", "richText", "image"]} />
```

For custom blocks, pass the resolved `styles` prop to [getQubixRootProps](/api/integration) along with the layout.

## createRendererFromCatalog

Importing `@qubix-editor/editor/runtime` injects built-in Box CSS. Host apps do not import a separate editor stylesheet.

```tsx
import { createRendererFromCatalog } from "@qubix-editor/editor/runtime";

const { renderPage, validateConfig } = createRendererFromCatalog({
  catalog: fullCatalog,
  mode: "desktop",
});

renderPage(pageConfig, {
  providerData: { products },
  actions: {
    addToCart: (ctx) => cart.add(ctx.nodeId),
  },
});
```

### Factory params

| Param | Type | Description |
| --- | --- | --- |
| `catalog` | `QubixNodeCatalogItem[]` | Merged catalog |
| `mode` | `"mobile"` \| `"desktop"` | Initial device mode before the container is measured |
| `className` | `string` | Wrapper class on page root |
| `renderModal` | `(params: RenderModalParams) => ReactNode` | Custom modal host |

### `renderPage` options

| Option | Type | Description |
| --- | --- | --- |
| `mode` | `"mobile"` \| `"desktop"` | Initial device mode for this render, before container measurement |
| `providerData` | `Record<string, unknown>` | Context data for blocks |
| `actions` | `QubixActionsMap` | Handlers for `action://` links |

Authoring-side action names for the editor link picker come from `createEditorFromCatalog({ actionNames })` — see [Editor runtime](/guides/editor-runtime). Published `renderPage` options are `mode`, `providerData`, and `actions`.

## Types

| Type | Description |
| --- | --- |
| `CreateRendererFromCatalogParams` | Renderer factory params |
| `PublicPageRuntimeFromCatalog` | Factory return type |
| `RenderPageFromCatalog` | Render function type |
| `RenderPageFromCatalogParams` | Per-render options |
| `RenderModalParams` | Modal host params (`isOpen`, `modalId`, `onClose`, `mode`, `blocks`, `content`, `modals`) |
| `RenderRendererModalParams` | Alias of `RenderModalParams` |
| `QubixCatalogGroup` | Catalog group shape |
| `CatalogTemplate` | Insert-menu template shape |
| `QubixProviderData` | Provider data bag |
| `QubixActionsMap` | Map of action name → handler |
| `QubixActionHandler` | Single action handler |
| `QubixEditorActionConfig` | Editor action config entry |
| `QubixRuntimeActionHandlers` | Runtime action handlers bag |
| `RuntimeActionContext` | Context passed to action handlers (`nodeId`, …) |

Action and modal types are also available from [`@qubix-editor/editor/integration`](/api/integration).

## Guides

- [Page runtime](/guides/page-runtime)
- [Modals & modal links](/guides/modals)
- [Editor runtime](/guides/editor-runtime) — `actionNames` for authoring
- [Validation & typing](/guides/validation)
