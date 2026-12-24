# Provider data & context

Pass arbitrary data from your app into block components via **provider data** and React context.

## Provider data

Set at render time:

```tsx
<editor.Provider
  config={pageConfig}
  onChange={setPageConfig}
  providerData={{ products: productCatalog, user: currentUser }}
>
  <editor.Controls />
</editor.Provider>
```

```tsx
renderPage(pageConfig, {
  providerData: { products: productCatalog },
});
```

## Access in blocks

```tsx
import { useQubixContext } from "@qubix-editor/editor/integration";

function ProductGrid() {
  const { products } = useQubixContext<{ products: Product[] }>();
  // ...
}
```

Provider data is typed via the generic on `useQubixContext<T>()`.

## Device context

Responsive blocks read the current device:

```tsx
import { useDevice } from "@qubix-editor/editor/integration";

const device = useDevice(); // "mobile" | "desktop"
```

On published pages, device comes from the measured `qubix` container. `renderPage({ mode })` is the initial value before that measurement.

## QubixProvider

The page runtime wraps output in `QubixProvider` automatically. For manual control:

```tsx
import { QubixProvider } from "@qubix-editor/editor/integration";

<QubixProvider data={{ products }} device="desktop">
  {children}
</QubixProvider>
```

## QubixDeviceProvider

Scope device context to a subtree:

```tsx
import { QubixDeviceProvider } from "@qubix-editor/editor/integration";

<QubixDeviceProvider mode="mobile">
  {children}
</QubixDeviceProvider>
```

## Render child blocks

Prefer `RenderBlockChildren` for container blocks:

```tsx
import { getQubixDropParentProps, RenderBlockChildren } from "@qubix-editor/editor/integration";

return (
  <div {...getQubixDropParentProps()}>
    <RenderBlockChildren children={children} dropCells />
  </div>
);
```

For labeled slots (tabs, accordion), prefer `useSlotItems()`. For one-off rendering of a single child, use `useRenderQubixNode()`:

```tsx
import { useSlotItems, useRenderQubixNode } from "@qubix-editor/editor/integration";

const items = useSlotItems(children, {
  parentBlockType: "tabs",
  titleOverrides: panelTitles,
});

const renderQubixNode = useRenderQubixNode();
return renderQubixNode(child);
```

## Context exports

| Export | Purpose |
| --- | --- |
| `QubixProvider` | Root context provider |
| `QubixDeviceProvider` | Device-scoped provider |
| `QubixContext` | Raw context object |
| `useQubixContext()` | Read provider data |
| `useDevice()` | Current device mode |
| `useQubixModalRuntime()` | Modal open/close API |
| `useRenderQubixNode()` | Low-level: render a child block |
| `RenderBlockChildren` | JSX helper for nested container children |
| `useSlotItems(children, options?)` | Returns items with stable keys, rendered content and optional titles. |

## Related

- [Editor runtime](/guides/editor-runtime) — `providerData` option
- [Page runtime](/guides/page-runtime) — publish-time context
- [Slots & composition](/guides/slots) — `RenderBlockChildren`, `useSlotItems`
- [@qubix-editor/editor/integration](/api/integration) — context hooks and providers
