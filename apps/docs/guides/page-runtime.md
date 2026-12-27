# Page runtime

`createRendererFromCatalog` from `@qubix-editor/editor/runtime` renders published pages without editor chrome.

## Basic usage

```tsx
import { createRendererFromCatalog } from "@qubix-editor/editor/runtime";

const { renderPage, validateConfig } = createRendererFromCatalog({
  catalog: appQubixNodesCatalog,
});

const result = validateConfig(savedPageConfig);

function PublishedPage() {
  if (!result.success) return null;

  return renderPage(result.data, {
    mode: "desktop",
    providerData: { products },
    actions: {
      addToCart: (ctx) => {
        console.log("addToCart", ctx.nodeId, ctx.node);
      },
    },
  });
}
```

## Parameters

| Param | Description |
| --- | --- |
| `catalog` | Merged catalog (same blocks as the editor) |
| `mode` | Default device mode: `"mobile"` or `"desktop"` |
| `className` | Optional wrapper class on the page root |
| `renderModal` | Custom modal host for published pages |

## renderPage options

```tsx
renderPage(pageConfig, {
  mode: "desktop",
  providerData: { user, products },
  actions: {
    addToCart: (ctx) => cart.add(ctx.nodeId),
  },
});
```

The renderer wraps output in `QubixProvider` and recursively renders the block tree with your catalog components.

When a block link is configured as `action://addToCart`, the matching handler from `actions` is invoked.

## Editor vs page runtime

| | Editor | Page |
| --- | --- | --- |
| Factory | `createEditorFromCatalog` | `createRendererFromCatalog` |
| Import | `@qubix-editor/editor/editor` | `@qubix-editor/editor/runtime` |
| Output | On-page editor overlay | Block tree only |
| [Page variables](/guides/variables) | Edit references such as <code v-pre>{{city}}</code> | `renderPage` substitutes values from `pageConfig.vars` in block props |
| CSS | Overlay + Box styles ship with `/editor` | Built-in Box CSS ships with `/runtime`; host catalog CSS stays in the app |
| `action://` | Use `actionNames` for the link picker and pass `actions` to the page for live handlers | Real handlers via `renderPage({ actions })` |
| Use case | Content authoring | Public routes |

Use the **same catalog** in both runtimes so blocks render identically in the editor preview and on published pages.

## Device mode

On published pages, responsive layout follows the named `qubix` container (see [Responsive styling](/guides/responsive-styling)):

- container `<= 1024px` → mobile layout
- container `>= 1025px` → desktop layout

`useDevice()` reads the same measured width. `mode` on `renderPage` is the initial value before measurement and the SSR fallback. After measurement, container width is the source of truth.

## Modal and action links

`QubixProvider` inside `renderPage` captures clicks on `modal://` and `action://` anchors automatically. Pass handlers via `renderPage({ actions })` and optionally `renderModal` — block components only need a normal `<a href={...}>`.

See [Modals & modal links](/guides/modals).

## Standalone validator

Create a validator without a full renderer:

```tsx
import { createPageConfigValidatorFromCatalog } from "@qubix-editor/editor/runtime";

const validate = createPageConfigValidatorFromCatalog({ catalog });
const result = validate(apiResponse);
```

## Related

- [Editor runtime](/guides/editor-runtime) — authoring path (`actionNames`)
- [Modals & modal links](/guides/modals) — `modal://` and `action://`
- [Page config JSON](/guides/page-config) — JSON shape
- [Validation & typing](/guides/validation) — safe-parse patterns
- [@qubix-editor/editor/runtime](/api/runtime) — `createRendererFromCatalog` API
- [@qubix-editor/editor/integration](/api/integration) — `QubixActionsMap`, `RuntimeActionContext`
