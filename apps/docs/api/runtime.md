# @qubix-editor/editor/runtime

Page renderer, validators, and React catalogs. The same exports are available from `@qubix-editor/react/runtime`. For Vue, Angular and Svelte see [the native page examples](/overview/architecture#from-json-to-a-page).

## Functions

| Export | Description |
| --- | --- |
| `builtInCatalog` | Ready-to-use catalog with Box, Text, RichText and Image |
| `createQubix(options)` | Returns `Page`, `Editor`, `validateConfig` and `createBlock` |
| `createRendererFromCatalog(params)` | Returns `{ renderPage, validateConfig }` |
| `createPageConfigValidatorFromCatalog(params)` | Standalone validator factory |
| `defineBlock(definition)` | Build a React catalog item. Requires `component`. Optional `ai` notes are described in [Edit through MCP](/guides/mcp) |
| `defineCatalog(blocks)` | Combine React catalog items with unique types |
| `mergeQubixNodeCatalogs(...catalogs)` | Merge React catalogs (later wins on type collision) |
| `withCatalogComponents(catalog, components, overrides?)` | Attach components to a data catalog from [`/catalog`](/api/catalog) |
| `parseModalIdFromHref(href)` | Extract modal id from `modal://` href |
| `parseActionNameFromHref(href)` | Extract action name from `action://` href |

## React catalogs

Use `defineBlock` and `defineCatalog` here for a React-only catalog. `defineBlock` accepts `component`, and optionally `layerIcon` and `getLayerName`.

```tsx
import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";

const catalog = defineCatalog([
  defineBlock({
    type: "hero",
    name: "Hero",
    component: Hero,
    props: heroProps,
  }),
]);
```

To reuse a [shared data catalog](/guides/catalog#split-catalog-for-server-core), call `withCatalogComponents(definitions, components, overrides?)`. Supply a component for each block type. Each entry in `CatalogOverrides` accepts `layerIcon`, `getLayerName` and `fields` keyed by field path. The resulting `QubixNodeCatalogItem` keeps the original schema and defaults.

`/runtime` also re-exports data helpers such as `withCatalogProps` and `coreQubixNodesCatalog`. Prefer `/catalog` when the module must stay Node-safe.

## createQubix

`qubix` is a local runtime that you create once per catalog.

```ts
import { builtInCatalog, createQubix } from "@qubix-editor/react/runtime";

const qubix = createQubix({ catalog: builtInCatalog });
```

Pass `catalog` or `catalogGroups`. You can supply `actionNames`, `providerData` and `renderModal` up front and load editor options with `loadEditorOptions`. The same factory supports public and editable pages. See [the React examples](/guides/editor-runtime) and [what ships in the initial bundle](/guides/editor-runtime#what-ships-in-the-initial-bundle).

| Component | Props |
| --- | --- |
| `qubix.Page` | `config`, `onChange`, `mode`, `providerData`, `actions`, `className`, `children` |
| `qubix.Editor` | `onSave`, `onPublish`, `uploadFile`, `placement`, `draggable`, `active`, `defaultActive`, `onActiveChange`, `defaultTab`, `styleBlockTypes`, `collaboration` |

Without `onChange` the page is read-only. Reflect the emitted object back into `config` to retain undo history. Use `qubix.validateConfig(input)` before rendering external documents and `qubix.createBlock(type, options?)` for typed defaults. Pass only the options you need, for example `qubix.createBlock("box", { children: [qubix.createBlock("text")] })`. The available options are `props`, `layout`, and `children`. `onSave` and `onPublish` receive the current page. `uploadFile(file)` returns a promise for the file URL.

### Collaboration

The `collaboration` prop accepts a function that receives the current editor API and returns React content. Render [`<Collaboration />` from `@qubix-editor/realtime-client`](/api/realtime-client#react-example) inside this callback. Omit the prop to keep the editor standalone.

### Block styles

The Properties panel shows Base and Styles for Box by default. Pass a replacement list to enable other block types. An empty list hides the tabs. Saved styles still render on read-only pages.

```tsx
<qubix.Editor styleBlockTypes={["box", "text", "richText", "image"]} />
```

For custom blocks, pass the resolved `styles` prop to [getQubixRootProps](/api/integration) along with the layout.

## createRendererFromCatalog

All four frameworks expose `validateConfig` and `renderPage` independently of `createQubix`. Svelte returns a component and props. Vue returns a VNode and Angular returns a component and inputs for `NgComponentOutlet`. Use [the dedicated Vue, Angular and Svelte entry points](/guides/page-runtime#basic-usage) for public builds.

The following React example returns a React element or `null`.

<<< @/snippets/PublishedPage.tsx

See [Page runtime](/guides/page-runtime) for actions and provider data. The runtime includes the built-in block CSS.

### React factory params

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

Authoring-side action names for the editor link picker come from `createQubix({ actionNames })` — see [Editor runtime](/guides/editor-runtime). Published `renderPage` options are `mode`, `providerData`, and `actions`.

## Types

| Type | Description |
| --- | --- |
| `CreateQubixOptions` | Options for the shared page and editor runtime |
| `QubixPageProps` / `QubixEditorProps` | Props for the two components returned by `createQubix` |
| `LazyEditorOptions` | Options loaded when the editor opens |
| `ValidateConfigInput` / `ValidateConfigFn` | Input and validator signature. The validator supplies missing `version` and `modals`. |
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
