import { getQubixDropCellProps } from "./qubixDrop";
import { useSlotItems } from "./useSlotItems";

import type { SlotContainerProps } from "./slotContainer";
import type { CSSProperties, ReactNode } from "react";

export type RenderBlockChildrenProps = {
  dropCells?: boolean;
  getCellProps?: (index: number) => { className?: string; style?: CSSProperties };
  children?: SlotContainerProps["children"];
  /** Optional per-child transform after render (layout wrappers, keys, etc.) */
  mapChild?: (child: ReactNode, index: number) => ReactNode;
};

export function RenderBlockChildren({
  children,
  mapChild,
  dropCells,
  getCellProps,
}: RenderBlockChildrenProps) {
  const items = useSlotItems(children);

  return items.map(({ key, content }, index) => {
    const child = mapChild ? mapChild(content, index) : content;

    if (!dropCells) return child;

    return (
      <div key={key} {...getCellProps?.(index)} {...getQubixDropCellProps()}>
        {child}
      </div>
    );
  });
}
