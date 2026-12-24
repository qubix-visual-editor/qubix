import { useUnit } from "effector-react";
import { memo, type ReactNode } from "react";

import { getSlotCatalogMetadata } from "@/lib/slotChildTitles";

import { getLayoutForMode } from "@/integration";
import { isContentSizedBlock } from "@/shared/contentSizedBlockTypes";
import { useEditorSettings } from "@/shared/editorApiContext";
import { type QubixNode } from "@/validation";

import { $previewEnabled } from "../../models";
import { usePreviewDeviceMode } from "../../PreviewArea/PreviewFlowCanvas/PreviewDeviceContext";
import { PaddingResizeHandles } from "../PaddingResizeHandles";
import { getPaddingInsets } from "../paddingValue";
import { SelectableFrame } from "../SelectableFrame";
import { useBlockPaddingResize } from "../useBlockPaddingResize";
import { useBlockResize } from "../useBlockResize";
import { useContainerEditorDrop } from "../useContainerEditorDrop";

type ChildBlockFrameProps = {
  block: QubixNode;
  children: ReactNode;
};

export const ChildBlockFrame = memo(function ChildBlockFrame({
  block,
  children,
}: ChildBlockFrameProps) {
  const previewEnabled = useUnit($previewEnabled);
  const { supportsHeight } = useEditorSettings();
  const qubixMode = usePreviewDeviceMode();
  const { maxWidth, height, alignment, onMaxWidthChange, onHeightChange } = useBlockResize(
    block.id,
    block.type,
    block.layout,
  );
  const { padding, onPaddingChange } = useBlockPaddingResize(block.id, block.type, block.layout);

  const isContainer = block.type === "box" || Boolean(getSlotCatalogMetadata(block.type));
  const { isOver, isDragging, drop } = useContainerEditorDrop(block.id, isContainer);

  const contentSized = isContentSizedBlock(block.type);
  const hasHeight = !contentSized && supportsHeight(block.type);
  const isHidden = getLayoutForMode(block.layout, qubixMode).hidden ?? false;

  if (previewEnabled) {
    return (
      <div style={{ display: "contents" }} data-qubix-node-id={block.id}>
        {children}
      </div>
    );
  }

  return (
    <SelectableFrame
      frameId={block.id}
      blockType={block.type}
      isHidden={isHidden}
      isDropTarget={isContainer && isOver && isDragging}
      dropRef={isContainer ? drop : undefined}
      data-qubix-node-id={block.id}
      alignment={alignment}
      maxWidth={maxWidth}
      paddingInsets={getPaddingInsets(padding)}
      onMaxWidthChange={onMaxWidthChange}
      height={hasHeight ? height : undefined}
      onHeightChange={hasHeight ? onHeightChange : undefined}
    >
      {({ isSelected, isSoleSelection }) => (
        <PaddingResizeHandles
          layout={padding}
          visible={!contentSized && isSelected && isSoleSelection}
          onPaddingChange={onPaddingChange}
        >
          {children}
        </PaddingResizeHandles>
      )}
    </SelectableFrame>
  );
});
