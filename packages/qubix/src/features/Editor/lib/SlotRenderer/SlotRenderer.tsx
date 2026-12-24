/* eslint-disable react-hooks/static-components */
import { memo, useCallback } from "react";

import { getSlotCatalogMetadata, getSlotChildTitle } from "@/lib/slotChildTitles";

import { type QubixNode } from "@/validation";

import { useContainerRendererModel } from "../containerRendererModel";
import { isEventOnDescendantBlock } from "../editorFrameInteraction";
import { getBlockComponent } from "../externalComponentsRegistry";
import { renderContainerChildren } from "../renderContainerChildren";
import { useFrameSelection } from "../useFrameSelection";

type SlotRendererProps = {
  block: QubixNode;
};

function getEditorPanelTitles(block: QubixNode): string[] | undefined {
  const metadata = getSlotCatalogMetadata(block.type);
  if (!metadata) {
    return undefined;
  }

  const children = block.children ?? [];

  if (children.length === 0) {
    return [`${metadata.titlePrefix} 1`];
  }

  return children.map((child, index) => getSlotChildTitle(child, index, block.type));
}

export const SlotRenderer = memo(function SlotRenderer({ block }: SlotRendererProps) {
  const { children, layout, previewEnabled } = useContainerRendererModel({ block });
  const { handleSelect } = useFrameSelection(block.id, block.type);

  const handleSlotClick = useCallback(
    (e: React.MouseEvent) => {
      if (isEventOnDescendantBlock(e, block.id)) {
        return;
      }

      handleSelect(e);
    },
    [block.id, handleSelect],
  );
  const Component = getBlockComponent(block.type);

  const qubixProps = {
    ...(block.props as Record<string, unknown>),
    layout,
    children,
  };

  if (previewEnabled) {
    return <Component {...qubixProps} />;
  }

  const panelTitles = getEditorPanelTitles(block);

  return (
    <Component
      {...qubixProps}
      children={renderContainerChildren({ children })}
      {...(panelTitles ? { panelTitles } : {})}
      editorSlotBlockId={block.id}
      data-qubix-node-id={block.id}
      onClick={handleSlotClick}
    />
  );
});
