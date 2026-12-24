import { useUnit } from "effector-react";
import React, { memo } from "react";

import { type QubixNode } from "@/validation";

import { getLayoutForMode, useRenderQubixNode } from "../../../integration";
import { $previewEnabled } from "../models";

import { BlockWrapper } from "./BlockWrapper";
import { DropZoneBetweenBlocks } from "./DropZoneBetweenBlocks";
import { usePreviewDeviceMode } from "./PreviewFlowCanvas/PreviewDeviceContext";

type PreviewBlocksContentProps = {
  blocks: QubixNode[];
  previewEnabled: boolean;
};

export function PreviewBlocksContent({ blocks, previewEnabled }: PreviewBlocksContentProps) {
  return (
    <>
      <DropZoneBetweenBlocks
        insertIndex={0}
        total={blocks.length}
        previewEnabled={previewEnabled}
      />
      {blocks.map((block, index, filteredBlocks) => (
        <React.Fragment key={block.id}>
          <BlockRenderer block={block} />
          <DropZoneBetweenBlocks
            insertIndex={index + 1}
            total={filteredBlocks.length}
            previewEnabled={previewEnabled}
          />
        </React.Fragment>
      ))}
    </>
  );
}

type BlockRendererProps = {
  block: QubixNode;
};

const BlockRenderer = memo(({ block }: BlockRendererProps) => {
  const previewEnabled = useUnit($previewEnabled);
  const qubixMode = usePreviewDeviceMode();
  const renderQubixNode = useRenderQubixNode();
  const blockComponent = renderQubixNode(block, {
    mode: qubixMode,
  });

  if (!blockComponent) {
    return null;
  }

  const isHidden = getLayoutForMode(block.layout, qubixMode).hidden ?? false;

  if (previewEnabled) {
    return (
      <div style={{ display: "contents" }} data-qubix-node-id={block.id}>
        {blockComponent}
      </div>
    );
  }

  return (
    <BlockWrapper type={block.type} blockId={block.id} layout={block.layout} isHidden={isHidden}>
      {blockComponent}
    </BlockWrapper>
  );
});
