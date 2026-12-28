# Slots & composition

For Tabs, Accordion and Carousel, use one Box per item. Each Box handles canvas drops into its own content. Use Layers to add or reorder the items themselves. A container that directly arranges several children, such as a Card body, owns its layout and drop cells.

## Define a slot block

`slot` and `defaultChildren` belong on the data definition. In a React-only app, keep `component` on the same `/runtime` `defineBlock`:

```tsx
import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";
import { LayoutPanelLeft } from "lucide-react";

import { Tabs } from "./Tabs";
import { tabsCatalogProps } from "./types";

export const tabsQubixNodesCatalog = defineCatalog([
  defineBlock({
    type: "tabs",
    name: "Tabs",
    description: "Tabbed panels — each tab is a slot for nested blocks",
    layerIcon: <LayoutPanelLeft aria-hidden strokeWidth={2} />,
    component: Tabs,
    props: tabsCatalogProps,
    slot: {
      titlePrefix: "Tab",
    },
    defaultChildren: (createQubixNode) => [
      createQubixNode("box"),
      createQubixNode("box"),
    ],
  }),
]);
```

If Core also runs on the server, put the same fields, `slot` and `defaultChildren` in `/catalog` `defineBlock`, then attach `Tabs` with `withCatalogComponents`. See [Catalog & custom blocks](/guides/catalog).

| Catalog option | Purpose |
| --- | --- |
| `slot.titlePrefix` | Label prefix in layers panel (e.g. "Tab 1", "Tab 2") |
| `defaultChildren` | Factory for initial child blocks when the block is created |

## Render nested children {#renderblockchildren}

For containers that just nest blocks (no labeled slot tabs), use `RenderBlockChildren`. It wires `useDevice` + `useRenderQubixNode` and accepts either `QubixNode[]` or already-rendered React nodes:

```tsx
import {
  getQubixDropParentProps,
  getQubixRootProps,
  RenderBlockChildren,
} from "@qubix-editor/editor/integration";

export function Section({ layout, children }: SectionProps) {
  const rootProps = getQubixRootProps(layout, { type: "section" });

  return (
    <div {...rootProps}>
      <div {...getQubixDropParentProps("column")}>
        <RenderBlockChildren children={children} dropCells />
      </div>
    </div>
  );
}
```

Use `dropCells` to wrap each child in one marked div. The original block ID or React key keeps the cell stable across reorders. Optional `mapChild` runs first, and `getCellProps(index)` styles the wrapper. Omit `dropCells` when you supply the cell markers yourself.

Prefer this over calling `useRenderQubixNode` + mapping children by hand. For labeled slots (tabs, panels with titles/keys), use `useSlotItems` (or low-level `resolveLabeledSlotItems`).

## Custom children with useSlotItems

Call `useSlotItems(children)` for a list of `{ key, content }` pairs. The hook reads the renderer and device from Qubix. Keys come from block IDs or React keys, falling back to the index for unkeyed children. Give reorderable React children explicit keys.

For labels, pass `{ parentBlockType: "tabs" }` to use the catalog prefix or `{ titleFallbackPrefix: "Tab" }` to choose one. Each title uses the corresponding `titleOverrides` entry, then the block's layer title, then the numbered prefix. The old `useLabeledSlotItems({ children, ...options })` call remains available.

### Swiper React

Give each slide its own Box in the document. [Swiper React](https://swiperjs.com/react) handles navigation. Each Box already provides a drop target for its contents, so the carousel needs no drop markers.

Add the first Box in Layers or seed it in the catalog. Use Layers to add, reorder or remove slides. On the canvas, drop blocks directly into a slide's Box.

```tsx
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { useSlotItems, type SlotBlockProps } from "@qubix-editor/editor/integration";

export function Carousel({ children }: SlotBlockProps) {
  const slides = useSlotItems(children);

  return (
    <Swiper slidesPerView={3}>
      {slides.map(({ key, content }) => (
        <SwiperSlide key={key}>{content}</SwiperSlide>
      ))}
    </Swiper>
  );
}
```

## Tabs with a UI kit

When your UI kit already renders a panel, pass the Box through directly. For example, inside Radix Tabs, render the panels alongside the tab list.

```tsx
{items.length === 0 && EMPTY_SLOT_PLACEHOLDER}
{items.map(({ key, content }) => (
  <TabsContent key={key} value={key} className="min-h-8 pt-3">
    {content}
  </TabsContent>
))}
```

## Slot component props

Slot container components receive slot helpers:

```tsx
import {
  QubixSlotPanels,
  useSlotItems,
  useSlotActiveKey,
  type SlotBlockProps,
} from "@qubix-editor/editor/integration";

type TabsProps = SlotBlockProps & {
  ariaLabel?: string;
};

export function Tabs({ children, panelTitles, editorSlotBlockId }: TabsProps) {
  const items = useSlotItems(children, {
    parentBlockType: "tabs",
    titleOverrides: panelTitles,
  });
  const [activeKey, setActiveKey] = useSlotActiveKey(
    editorSlotBlockId,
    items.map((item) => item.key),
  );
  return (
    <>
      <div role="tablist" aria-label="Tabs">
        {items.map(({ key, title }) => (
          <button key={key} type="button" role="tab" id={`tab-${key}`}
            aria-controls={`panel-${key}`} aria-selected={key === activeKey}
            onClick={() => setActiveKey(key)}>
            {title}
          </button>
        ))}
      </div>
      <QubixSlotPanels items={items} activeKey={activeKey} keepMounted
        getPanelProps={({ key }) => ({
          id: `panel-${key}`, "aria-labelledby": `tab-${key}`,
        })}
      />
    </>
  );
}
```

## Slot utilities

| Export | Purpose |
| --- | --- |
| `RenderBlockChildren` | Render nested children as JSX (simple containers) |
| `getQubixDropParentProps(layout?, { reverse }?)` | Marks a container as the canvas drop parent (`column` / `row` / `grid`) |
| `getQubixDropCellProps()` | Marks the wrapper around one nested block |
| `QubixSlotPanels` | One panel per item, with an empty drop target when the list is empty |
| `useQubixDropOwnerProps()` | Identifies the block and editor that own portaled content |
| `QubixSlotPanel` | Renders its child directly and shows a drop placeholder when empty |
| `useSlotItems(children, options?)` | Returns items with stable keys, rendered content and optional titles. |
| `useRenderQubixNode()` | Low-level: render a single child block by reference |
| `useSlotActiveKey()` | Currently active slot key in the editor |
| `resolveSlotActiveKey()` | Resolve active key from props |
| `resolveLabeledSlotItems()` | Low-level map children to labeled slot items |
| `SLOT_EMPTY_PLACEHOLDER_KEY` | Placeholder key for empty slots |
| `EMPTY_SLOT_PLACEHOLDER` | Placeholder component |

## Types

```tsx
import type {
  SlotBlockProps,
  SlotContainerProps,
  SlotEditorProps,
} from "@qubix-editor/editor/integration";
```

- `SlotBlockProps` — block that owns slots (receives `children`)
- `SlotContainerProps` — slot wrapper inside a block
- `SlotEditorProps` — editor-only slot chrome

## Composition patterns

1. **Tabs** — one slot per tab, switch active slot in the component
2. **Sections** — single child slot for arbitrary nested content
3. **Grid cells** — Box with multiple BoxCell children

Built-in Box supports nested blocks without explicit slot metadata. Use `slot` when you need labeled slot tabs in the layers panel.

`QubixSlotPanels` uses the first item when the active key disappears. With no items it renders a presentation-only placeholder. By default inactive panels unmount. With `keepMounted` they retain their state and receive `hidden`, which excludes them from canvas drops. The low-level `QubixSlotPanel` represents one item. Keep the buttons and their keyboard interactions in your component or UI kit.

## Migration — explicit canvas drop contract {#explicit-canvas-drop}

**Breaking change.** Update each container in your catalog before upgrading the editor. Existing PageConfig JSON, catalog schemas and saved documents need no conversion. Legacy CSS classes and wrapper depth no longer determine insertion. A missing parent or cell disables the affected canvas target and produces one development warning per block type. Layers still operates on the document tree.

Before, a container might rely on a layout class alone.

```tsx
<div className="qubix-layout-container">
  <RenderBlockChildren children={children} />
</div>
```

After, mark the element that owns the cells. Keep each marked cell a direct child. If you already have a wrapper, spread `getQubixDropCellProps()` onto it instead of creating a second wrapper.

```tsx
<div className="qubix-layout-container" {...getQubixDropParentProps()}>
  <RenderBlockChildren children={children} dropCells />
</div>
```

### Rows and grids

These helpers come from `@qubix-editor/editor/integration`. Match the markers to your CSS. For normal rows omit `reverse` and use `flexDirection: "row"`.

```tsx
<div {...getQubixDropParentProps("row", { reverse: true })}
  style={{ display: "flex", flexDirection: "row-reverse", gap: 12 }}>
  <RenderBlockChildren children={children} dropCells
    getCellProps={index => ({ style: { flex: index === 0 ? 2 : 1, minWidth: 0 } })} />
</div>
```

```tsx
<div {...getQubixDropParentProps("grid")}
  style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
  <RenderBlockChildren children={children} dropCells />
</div>
```

### Accordion

Keep your UI kit's trigger and panel semantics. Render the section’s Box directly inside the panel. Hide or unmount collapsed sections. Here `items` comes from `useSlotItems`.

```tsx
import { EMPTY_SLOT_PLACEHOLDER } from "@qubix-editor/editor/integration";

return items.length ? (
  <Accordion type="multiple">
    {items.map(item => (
      <AccordionItem key={item.key} value={item.key}>
        <AccordionTrigger>{item.title}</AccordionTrigger>
        <AccordionContent>{item.content}</AccordionContent>
      </AccordionItem>
    ))}
  </Accordion>
) : EMPTY_SLOT_PLACEHOLDER;
```

### Portals

For a Dialog or Sheet rendered outside the canvas DOM, call the hook in the block and spread the owner props onto the portaled drop parent. React context carries the block ID and editor scope. Do not copy `data-qubix-node-id` to the portal. For a page modal host, render the supplied `content` so its root keeps the modal ID even when empty.

```tsx
import { createPortal } from "react-dom";
import { getQubixDropParentProps, RenderBlockChildren,
  useQubixDropOwnerProps, type SlotBlockProps } from "@qubix-editor/editor/integration";

function PortalBody({ children }: SlotBlockProps) {
  const owner = useQubixDropOwnerProps();
  return createPortal(
    <div {...owner} {...getQubixDropParentProps()}>
      <RenderBlockChildren children={children} dropCells />
    </div>,
    document.body,
  );
}
```

### Canvas and Layers

Given JSON siblings `[A, B, C]` with only A and C rendered, dropping after A or before C on canvas inserts at zero-based index 2, yielding `[A, B, X, C]`. Layers includes B, so dropping after A there inserts at index 1. If your editor reveals hidden blocks, those rendered cells also count on canvas.

## Related

- [Catalog & custom blocks](/guides/catalog) — register slot blocks
- [Page config JSON](/guides/page-config) — `children` in block tree
- [Examples: Recipes](/examples/recipes) — Tabs walkthrough
- [@qubix-editor/editor/integration](/api/integration) — Slot component and utilities
