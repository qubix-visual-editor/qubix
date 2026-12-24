# Provider data & context

Pass arbitrary data from your app into block components via **provider data** and React context.

## Provider data

Set at render time:

```tsx
renderEditor({
  persistence: {
    getConfig: async () => pageConfig,
    uploadFile: async (file) => URL.createObjectURL(file),
  },
  providerData: { products: productCatalog, user: currentUser },
});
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

On published pages, device comes from `renderPage({ mode })` or CSS breakpoints.

## QubixProvider

The page runtime wraps output in `QubixProvider` automatically. For manual control:

```tsx
import { QubixProvider } from "@qubix-editor/editor/integration";

<QubixProvider data={{ products }} mode="desktop">
  {children}
</QubixProvider>
```

## QubixDeviceProvider

Scope device context to a subtree (used internally by preview viewports):

```tsx
import { QubixDeviceProvider } from "@qubix-editor/editor/integration";

<QubixDeviceProvider mode="mobile">
  {children}
</QubixDeviceProvider>
```

## Render child blocks

Prefer `RenderBlockChildren` for container blocks:

```tsx
import { RenderBlockChildren } from "@qubix-editor/editor/integration";

return <RenderBlockChildren children={children} />;
```

For labeled slots (tabs, accordion), prefer `useLabeledSlotItems()`. For one-off rendering of a single child, use `useRenderQubixNode()`:

```tsx
import { useLabeledSlotItems, useRenderQubixNode } from "@qubix-editor/editor/integration";

const items = useLabeledSlotItems({
  children,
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
| `useLabeledSlotItems()` | Labeled multi-panel slots (titles + keys) |

## Related

- [Editor runtime](/guides/editor-runtime) — `providerData` option
- [Page runtime](/guides/page-runtime) — publish-time context
- [Slots & composition](/guides/slots) — `RenderBlockChildren`, `useLabeledSlotItems`
- [@qubix-editor/editor/integration](/api/integration) — context hooks and providers
