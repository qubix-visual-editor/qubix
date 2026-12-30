export const QUBIX_DROP_PARENT_ATTR = "data-qubix-drop-parent";

export const QUBIX_DROP_CELL_ATTR = "data-qubix-drop-cell";

export const QUBIX_LAYOUT_ATTR = "data-qubix-layout";

export type QubixDropLayout = "column" | "row" | "grid";

export function getQubixDropParentProps(
  layout: QubixDropLayout = "column",
  options: { reverse?: boolean } = {},
) {
  return {
    "data-qubix-drop-parent": "",
    "data-qubix-layout": layout,
    ...(options.reverse ? { "data-qubix-reverse": "" } : {}),
  };
}

export function getQubixDropCellProps() {
  return {
    "data-qubix-drop-cell": "",
  };
}
