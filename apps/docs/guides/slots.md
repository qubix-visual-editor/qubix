# Slots & composition

Slots let a block contain nested child blocks. The editor shows slot tabs in the layers panel and allows drag-and-drop into each slot.

## Define a slot block

```tsx
import { defineQubixNodes } from "@qubix-editor/editor/runtime";
import { LayoutPanelLeft } from "lucide-react";

import { Tabs } from "./Tabs";
import { tabsCatalogProps } from "./types";

export const tabsQubixNodesCatalog = defineQubixNodes({
  tabs: {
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
  },
});
```

| Catalog option | Purpose |
| --- | --- |
| `slot.titlePrefix` | Label prefix in layers panel (e.g. "Tab 1", "Tab 2") |
| `defaultChildren` | Factory for initial child blocks when the block is created |

## Render nested children {#renderblockchildren}

For containers that just nest blocks (no labeled slot tabs), use `RenderBlockChildren`. It wires `useDevice` + `useRenderQubixNode` and accepts either `QubixNode[]` (preview/runtime) or already-rendered React nodes (editor):

```tsx
import { getQubixRootProps, RenderBlockChildren } from "@qubix-editor/editor/integration";

export function Section({ layout, children }: SectionProps) {
  const rootProps = getQubixRootProps(layout, { type: "section" });

  return (
    <div {...rootProps}>
      <RenderBlockChildren children={children} />
    </div>
  );
}
```

Optional `mapChild` transforms each rendered child (layout wrappers, keys, etc.) — Box uses it for row flex cells.

Prefer this over calling `useRenderQubixNode` + mapping children by hand. For labeled slots (tabs, panels with titles/keys), use `useLabeledSlotItems` (or low-level `resolveLabeledSlotItems`).

## Slot component props

Slot container components receive slot helpers:

```tsx
import {
  useLabeledSlotItems,
  useSlotActiveKey,
  type SlotBlockProps,
} from "@qubix-editor/editor/integration";

type TabsProps = SlotBlockProps & {
  ariaLabel?: string;
};

export function Tabs({ children, panelTitles, editorSlotBlockId }: TabsProps) {
  const items = useLabeledSlotItems({
    children,
    parentBlockType: "tabs",
    titleOverrides: panelTitles,
  });
  const [activeKey, setActiveKey] = useSlotActiveKey(
    editorSlotBlockId,
    items.map((item) => item.key),
  );
  // render items[].title / items[].content
}
```

## Slot utilities

| Export | Purpose |
| --- | --- |
| `RenderBlockChildren` | Render nested children as JSX (simple containers) |
| `useLabeledSlotItems()` | Labeled multi-panel slots (tabs/accordion) — titles + keys |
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

## Related

- [Catalog & custom blocks](/guides/catalog) — register slot blocks
- [Page config JSON](/guides/page-config) — `children` in block tree
- [Examples: Recipes](/examples/recipes) — Tabs walkthrough
- [@qubix-editor/editor/integration](/api/integration) — Slot component and utilities
