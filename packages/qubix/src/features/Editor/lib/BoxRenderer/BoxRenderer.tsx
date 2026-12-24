import { memo, useCallback } from "react";

import { Box, defaultBoxProps } from "@/integration";
import { type QubixNode } from "@/validation";

import { useContainerRendererModel } from "../containerRendererModel";
import { isEventOnDescendantBlock } from "../editorFrameInteraction";
import { useFrameSelection } from "../useFrameSelection";

type BoxRendererProps = {
  block: QubixNode;
};

export const BoxRenderer = memo(function BoxRenderer({ block }: BoxRendererProps) {
  const {
    children: boxChildren,
    layout,
    previewEnabled,
    renderedChildren,
  } = useContainerRendererModel({
    block,
    renderChildrenOptions: { wrapWithBoxCell: true },
  });
  const { handleSelect } = useFrameSelection(block.id, block.type);
  const handleBoxClick = useCallback(
    (e: React.MouseEvent) => {
      if (isEventOnDescendantBlock(e, block.id)) {
        return;
      }

      handleSelect(e);
    },
    [block.id, handleSelect],
  );

  const childLayouts = boxChildren.map((child) => child.layout);

  if (previewEnabled) {
    return (
      <Box layout={layout} {...defaultBoxProps} {...block.props} childLayouts={childLayouts}>
        {boxChildren}
      </Box>
    );
  }

  return (
    <Box
      layout={layout}
      {...defaultBoxProps}
      {...block.props}
      childLayouts={childLayouts}
      data-qubix-node-id={block.id}
      onClick={handleBoxClick}
    >
      {renderedChildren}
    </Box>
  );
});
