import { useMemo, type ReactNode } from "react";

import { type QubixNode } from "@/validation";

import { resolveLabeledSlotItems } from "./slotChildren";
import { useDevice, useRenderQubixNode } from "./useQubix";

type UseLabeledSlotItemsParams = {
  children?: ReactNode | ReactNode[] | QubixNode[];
  parentBlockType: QubixNode["type"];
  titleOverrides?: string[];
  titleFallbackPrefix?: string;
};

/**
 * Hook counterpart to {@link RenderBlockChildren} for labeled multi-panel slots
 * (tabs, accordion). Wires device + renderQubixNode and returns titled items.
 */
export function useLabeledSlotItems({
  children,
  parentBlockType,
  titleOverrides,
  titleFallbackPrefix,
}: UseLabeledSlotItemsParams) {
  const device = useDevice();
  const renderQubixNode = useRenderQubixNode();

  return useMemo(
    () =>
      resolveLabeledSlotItems({
        children,
        renderQubixNode,
        device,
        parentBlockType,
        titleOverrides,
        titleFallbackPrefix,
      }),
    [children, device, parentBlockType, renderQubixNode, titleFallbackPrefix, titleOverrides],
  );
}
