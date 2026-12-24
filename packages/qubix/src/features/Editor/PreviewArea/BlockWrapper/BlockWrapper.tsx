import { useUnit } from "effector-react";
import { memo, type ReactNode } from "react";

import { getSlotCatalogMetadata } from "@/lib/slotChildTitles";

import { isContentSizedBlock } from "@/shared/contentSizedBlockTypes";
import { useEditorSettings } from "@/shared/editorApiContext";
import { type QubixLayout } from "@/validation";

import { PaddingResizeHandles } from "../../lib/PaddingResizeHandles";
import { getPaddingInsets } from "../../lib/paddingValue";
import { SelectableFrame } from "../../lib/SelectableFrame";
import { useBlockPaddingResize } from "../../lib/useBlockPaddingResize";
import { useBlockResize } from "../../lib/useBlockResize";
import { useContainerEditorDrop } from "../../lib/useContainerEditorDrop";
import { $previewEnabled } from "../../models";

import styles from "./styles.module.scss";

type BlockWrapperProps = {
  children: ReactNode;
  blockId: string;
  isHidden?: boolean;
  type: string;
  layout: QubixLayout;
};

export const BlockWrapper = memo(function BlockWrapper({
  children,
  blockId,
  isHidden = false,
  type,
  layout,
}: BlockWrapperProps) {
  const { supportsHeight } = useEditorSettings();
  const previewEnabled = useUnit($previewEnabled);

  const { maxWidth, height, alignment, onMaxWidthChange, onHeightChange } = useBlockResize(
    blockId,
    type,
    layout,
  );
  const { padding, onPaddingChange } = useBlockPaddingResize(blockId, type, layout);

  const isContainer = type === "box" || Boolean(getSlotCatalogMetadata(type));
  const { isOver, isDragging, drop } = useContainerEditorDrop(blockId, isContainer);

  const contentSized = isContentSizedBlock(type);
  const hasHeight = !contentSized && supportsHeight(type);

  if (previewEnabled) {
    return children;
  }

  return (
    <SelectableFrame
      frameId={blockId}
      blockType={type}
      isHidden={isHidden}
      isDropTarget={isContainer && isOver && isDragging}
      dropRef={isContainer ? drop : undefined}
      className={styles.pointerEventsAuto}
      data-qubix-node-id={blockId}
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
