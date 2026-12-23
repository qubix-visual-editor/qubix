import { useContext, useMemo } from "react";

import { resolveSlotItems, type SlotItemOptions } from "./slotChildren";
import { SlotTitlesContext } from "./slotTitlesContext";
import { useDevice, useRenderQubixNode } from "./useQubix";

import type { SlotContainerProps } from "./slotContainer";

export function useSlotItems(
  children: SlotContainerProps["children"],
  { parentBlockType, titleOverrides, titleFallbackPrefix }: SlotItemOptions = {},
) {
  const titles = useContext(SlotTitlesContext);
  const device = useDevice();
  const renderQubixNode = useRenderQubixNode();
  const prefix = titleFallbackPrefix ?? (parentBlockType ? titles.get(parentBlockType) : undefined);

  return useMemo(
    () =>
      resolveSlotItems({
        children,
        device,
        renderQubixNode,
        parentBlockType,
        titleOverrides,
        titleFallbackPrefix: prefix,
      }),
    [children, device, renderQubixNode, parentBlockType, titleOverrides, prefix],
  );
}

/** @deprecated Use useSlotItems(children, options). */
export function useLabeledSlotItems({
  children,
  ...options
}: SlotContainerProps & SlotItemOptions & { parentBlockType: string }) {
  return useSlotItems(children, options);
}
