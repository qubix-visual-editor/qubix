# Page runtime

Choose the rendering API that fits your route.

| Route | What to use |
| --- | --- |
| Public or editable page in React, Vue, Angular or Svelte | [`createQubix` and a page component](/overview/architecture#from-json-to-a-page). Omit the editor on public routes. |
| Public page with a function-based API | `createRendererFromCatalog({ catalog })` → `validateConfig` and `renderPage` |
| Server job that only processes JSON | [`@qubix-editor/core`](/guides/server-automation) |

## Basic usage

| Framework | Import from | `renderPage(page)` returns |
| --- | --- | --- |
| React | `@qubix-editor/react/runtime` | React element or `null` |
| Vue | `@qubix-editor/vue/renderer` | Vue VNode |
| Svelte | `@qubix-editor/svelte/renderer` | `{ component, props }` for `<page.component {...page.props} />` |
| Angular | `@qubix-editor/angular/renderer` | `{ component, inputs }` for `NgComponentOutlet` |

<!--@include: @/snippets/standalone-renderer.md-->

For Vue, Angular and Svelte, import both the catalog helpers and the factory from `/renderer` to keep the editor controls and overlay out of the build. The factory is also available from `/runtime` for apps that support editing. Existing React apps can keep using `@qubix-editor/editor/runtime`.

For [SSR](/guides/frameworks#server-rendering), pass the React element to React DOM Server or the Vue VNode to Vue’s `renderToString`. In Angular, use the same outlet in the component rendered by `renderApplication`. Keep request-specific documents and provider data inside the request.

## Parameters

| Param | Description |
| --- | --- |
| `catalog` | Merged catalog (same blocks as the editor) |
| `mode` | Default device mode: `"mobile"` or `"desktop"` |
| `className` | React wrapper class on the page root |
| `renderModal` | React modal host |
| `modalComponent` | Vue, Angular or Svelte modal component |
| `providerData` | Default data for Vue, Angular or Svelte blocks |

## renderPage options

```tsx
renderPage(result.data, {
  mode: "desktop",
  providerData: { user, products },
  actions: {
    addToCart: (ctx) => cart.add(ctx.nodeId),
  },
});
```

All four renderers support these options. In React, `QubixProvider` supplies the page context.

When a block link is configured as `action://addToCart`, the matching handler from `actions` is invoked.

## Editor vs page runtime

The table below uses the React package paths.

| | Editor | Page |
| --- | --- | --- |
| Factory | `createEditorFromCatalog` | `createRendererFromCatalog` |
| Import | `@qubix-editor/editor/editor` | `@qubix-editor/editor/runtime` |
| Output | On-page editor overlay | Block tree only |
| [Page variables](/guides/variables) | Edit references such as <code v-pre>{{city}}</code> | `renderPage` substitutes values from `pageConfig.vars` in block props |
| CSS | Overlay + Box styles ship with `/editor` | Built-in Box CSS ships with `/runtime`; host catalog CSS stays in the app |
| `action://` | Use `actionNames` for the link picker and pass `actions` to the page for live handlers | Real handlers via `renderPage(page, { actions })` |
| Use case | Content authoring | Public routes |

Use the **same catalog** in both runtimes so blocks render identically in the editor preview and on published pages.

## Device mode

On published pages, responsive layout follows the named `qubix` container (see [Responsive styling](/guides/responsive-styling)):

- container `<= 1024px` → mobile layout
- container `>= 1025px` → desktop layout

`useDevice()` reads the same measured width. `mode` on `renderPage` is the initial value before measurement and the SSR fallback. After measurement, container width is the source of truth.

## Modal and action links

The page handles clicks on `modal://` and `action://` links. Pass handlers via `renderPage(page, { actions })`. For dialogs, supply `renderModal` in React or `modalComponent` in Vue, Angular and Svelte when creating the renderer.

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
