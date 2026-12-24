# @qubix-editor/editor/integration

Block components, React context, layout helpers, and slot utilities.

## Components

| Export | Description |
| --- | --- |
| `Box` | Layout container block |
| `BoxCell` | Box grid/flex cell |
| `Text` | Plain text content block |
| `RichText` | Formatted HTML content block (public / runtime) |
| `Image` | Image block |
| `sanitizeRichTextHtml` | Allowlist sanitizer for RichText HTML (write path / hosts; not used by runtime `RichText` render) |

Each component exports catalog wiring: `*CatalogMeta`, `*CatalogProps`, `*PropsSchema`, `default*Props`.

## Context

| Export | Description |
| --- | --- |
| `QubixProvider` | Root context provider |
| `QubixDeviceProvider` | Device-scoped provider |
| `QubixContext` | Raw React context |
| `useQubixContext()` | Read provider data |
| `useDevice()` | Current device mode |
| `useQubixModalRuntime()` | Modal open/close API |
| `useRenderQubixNode()` | Render a child block |

## Actions

| Export | Description |
| --- | --- |
| `RuntimeActionContext` | Context passed to `action://` handlers |
| `QubixActionHandler` | Single action handler type |
| `QubixActionsMap` | Map of action name → handler (pass to `renderPage`) |
| `QubixEditorActionConfig` | Editor-side action config entry |
| `QubixRuntimeActionHandlers` | Runtime handlers bag |

Wire handlers with `renderPage({ actions })` — see [Page runtime](/guides/page-runtime). Editor link picker names come from `createEditorFromCatalog({ actionNames })`.

## Layout & responsive

| Export | Description |
| --- | --- |
| `getQubixRootProps(layout, { type, styles })` | Layout variables, resolved styles and data attributes for the block root |
| `getStylesForMode(styles, device)` | Resolve a block’s `QubixStyles` to `DeviceStyles`. Components receive resolved values automatically. |
| `getQubixDropParentProps(layout?, { reverse }?)` | Marks a column (default), row or grid. Set `reverse: true` for a reversed flex axis |
| `getQubixDropCellProps()` | Drop-cell marker around one nested block |
| `responsiveClass(mode, classes)` | Device-aware className builder |
| `getLayoutForMode(layout, device)` | Resolve layout for device |
| `getValueForMode(value, device)` | Resolve device tuple prop (`[]` / null slot → `undefined`) |
| `resolveImagePropForMode(props, device)` | Resolve responsive image src |
| `resolveTypographyTextAlign(...)` | Resolve text alignment |

## Preview device

| Export | Description |
| --- | --- |
| `PREVIEW_DEVICE_ATTR` | `"data-preview-device"` |
| `PREVIEW_DEVICE_SELECTOR` | CSS selector for preview device |
| `parsePreviewDeviceAttr(value)` | Parse attribute value |
| `getPreviewDeviceFromElement(el)` | Find nearest preview device |

## Slots

| Export | Description |
| --- | --- |
| `RenderBlockChildren` | Renders nodes or React children. Optional `mapChild(child, index)` runs before `dropCells` wraps each child. |
| `QubixSlotPanels` | Renders `items` from `useSlotItems`, with `activeKey`, optional `keepMounted`, `className` and `getPanelProps(item)` for IDs and ARIA labels. |
| `useQubixDropOwnerProps()` | Pass the block ID and editor scope through a React portal. Returns an empty object outside a scoped renderer. |
| `QubixSlotPanel` | Renders its child directly, supports `keepMounted` and shows a drop placeholder when empty |
| `useSlotItems(children, options?)` | Returns items with stable keys, rendered content and optional titles. |
| `useLabeledSlotItems({ children, ...options })` | Deprecated compatibility wrapper for `useSlotItems(children, options)`. |
| `resolveLabeledSlotItems(...)` | Low-level map children to labeled slots |
| `resolveSlotActiveKey(...)` | Active slot key |
| `useSlotActiveKey()` | Hook for active slot |
| `SLOT_EMPTY_PLACEHOLDER_KEY` | Empty slot placeholder key |
| `EMPTY_SLOT_PLACEHOLDER` | Placeholder component |

With `dropCells` enabled, `getCellProps(index)` returns `{ className?: string, style?: CSSProperties }`. Without it the renderer adds no wrappers. The exported types are `RenderBlockChildrenProps`, `QubixSlotPanelsProps`, `QubixSlotPanelProps`, `SlotItem`, `SlotItemOptions`, `QubixDropLayout` and `QubixDropOwnerProps`.

See the [slot examples and migration guide](/guides/slots#explicit-canvas-drop).

## Inline editing

| Export | Description |
| --- | --- |
| `buildListEditableTextPath(listKey, prop, index)` | Editable path for list items |
| `parseEditableTextPath(path)` | Parse editable text path |
| `ParsedEditableTextProp` | Parsed path type |

## Registry

| Export | Description |
| --- | --- |
| `createQubixNodeRegistry(components)` | Component registry |
| `filterHiddenQubixNodes(blocks, mode)` | Filter blocks with `layout.hidden` for device |
| `ComponentsMap` | Component map type |

## Utilities

| Export | Description |
| --- | --- |
| `generateId()` | Generate block id |
| `RenderOptions` | Render options type |

## Slot types

| Type | Description |
| --- | --- |
| `SlotBlockProps` | Block that owns slots |
| `SlotContainerProps` | Slot wrapper |
| `SlotEditorProps` | Editor slot chrome |
| `QubixContextValue` | Context value shape |
| `QubixContextData` | Provider data type |
| `RenderQubixNodeFn` | Child render function |
| `QubixDevice` | Device enum |

## Guides

- [Built-in components](/guides/built-in-components) — Box, Text, RichText, Image, layout helpers
- [Responsive styling](/guides/responsive-styling)
- [Slots & composition](/guides/slots) — `RenderBlockChildren`, `useSlotItems`
- [Provider data & context](/guides/provider-data)
- [Inline text editing](/guides/inline-editing)
- [Page runtime](/guides/page-runtime) — `actions` map
- [Modals & modal links](/guides/modals)
