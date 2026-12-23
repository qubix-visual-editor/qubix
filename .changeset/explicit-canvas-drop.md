---
"@qubix-editor/editor": major
---

Breaking change: canvas drag and drop now requires explicit drop parents and cells. Mark containers with `getQubixDropParentProps()` and use `<RenderBlockChildren dropCells />` or `getQubixDropCellProps()` for each child. CSS classes and wrapper depth no longer identify targets.

Use `QubixSlotPanels` for named panels and `useQubixDropOwnerProps()` for portaled content. Panels render their Box directly. The Box owns canvas drops within the panel. Editor modal content now includes a marked root. Existing page JSON requires no migration. See [the migration guide](https://docs.qubix-editor.dev/guides/slots#explicit-canvas-drop).

Use `useSlotItems(children)` for custom layouts. Pass optional title settings for labeled panels. The previous `useLabeledSlotItems` hook remains available.
