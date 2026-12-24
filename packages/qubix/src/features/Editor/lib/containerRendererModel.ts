import { useStoreMap, useUnit } from "effector-react";

import { getLayoutForMode } from "@/integration";
import { type QubixNode } from "@/validation";

import { $hoveredFrameId, $previewEnabled, $selectedFrames } from "../models";
import { usePreviewDeviceMode } from "../PreviewArea/PreviewFlowCanvas/PreviewDeviceContext";

import {
  renderContainerChildren,
  type RenderContainerChildrenOptions,
} from "./renderContainerChildren";

type UseContainerRendererModelOptions = {
  block: QubixNode;
  renderChildrenOptions?: Omit<RenderContainerChildrenOptions, "children" | "previewEnabled">;
};

export const useContainerRendererModel = ({
  block,
  renderChildrenOptions,
}: UseContainerRendererModelOptions) => {
  const previewEnabled = useUnit($previewEnabled);
  const isHovered = useStoreMap({
    store: $hoveredFrameId,
    keys: [block.id],
    fn: (hoveredFrameId, [id]) => hoveredFrameId === id,
  });
  const isSelected = useStoreMap({
    store: $selectedFrames,
    keys: [block.id],
    fn: (selectedFrames, [id]) => id in selectedFrames,
  });
  const qubixMode = usePreviewDeviceMode();

  const children = block.children || [];
  const layout = getLayoutForMode(block.layout, qubixMode);
  const renderedChildren = renderContainerChildren({
    children,
    ...renderChildrenOptions,
    boxLayoutAlignment:
      renderChildrenOptions?.boxLayoutAlignment ??
      (renderChildrenOptions?.wrapWithBoxCell ? layout?.alignment : undefined),
  });

  return {
    previewEnabled,
    isHovered,
    isSelected,
    isContainerHovered: isHovered && !isSelected && !previewEnabled,
    layout,
    children,
    renderedChildren,
  };
};
