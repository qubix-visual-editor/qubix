# @qubix-editor/editor/runtime

Page renderer, validators, and catalog re-exports.

## Functions

| Export | Description |
| --- | --- |
| `createRendererFromCatalog(params)` | Returns `{ renderPage, validateConfig }` |
| `createPageConfigValidatorFromCatalog(params)` | Standalone validator factory |
| `parseModalIdFromHref(href)` | Extract modal id from `modal://` href |
| `parseActionNameFromHref(href)` | Extract action name from `action://` href |

## Catalog re-exports

Everything from `@qubix-editor/editor/catalog` is re-exported:

- `defineQubixNodes`, `withCatalogComponents`, `mergeQubixNodeCatalogs`
- `coreQubixNodesCatalog`, `createQubixNodeFactory`, `createCatalogTemplates`
- All catalog types

Prefer `@qubix-editor/editor/catalog` when defining blocks. Use `@qubix-editor/editor/runtime` when rendering published pages.

## createRendererFromCatalog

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
| `mode` | `"mobile"` \| `"desktop"` | Default device mode |
| `className` | `string` | Wrapper class on page root |
| `renderModal` | `(params) => ReactNode` | Custom modal host |

### `renderPage` options

| Option | Type | Description |
| --- | --- | --- |
| `mode` | `"mobile"` \| `"desktop"` | Override device mode for this render |
| `providerData` | `Record<string, unknown>` | Context data for blocks |
| `actions` | `QubixActionsMap` | Handlers for `action://` links |

Authoring-side action names for the editor link picker come from `createEditorFromCatalog({ actionNames })` — see [Editor runtime](/guides/editor-runtime).

## Types

| Type | Description |
| --- | --- |
| `CreateRendererFromCatalogParams` | Renderer factory params |
| `PublicPageRuntimeFromCatalog` | Factory return type |
| `RenderPageFromCatalog` | Render function type |
| `RenderPageFromCatalogParams` | Per-render options |
| `RenderRendererModalParams` | Published modal params |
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
