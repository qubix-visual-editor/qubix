import clsx from "clsx";
import { useUnit } from "effector-react";
import { memo } from "react";

import { getLayoutForMode } from "../../../../integration";
import { EditorSelectionOverlay } from "../../lib/EditorSelectionOverlay";
import { calculateInsertPosition } from "../../lib/pageConfigReducers";
import { filterTopLevelSelectedIds, sortIdsByTreeOrder } from "../../lib/selectionUtils";
import { useEditorDrop } from "../../lib/useEditorDrop";
import { usePageBlockTreeGetter } from "../../lib/usePageBlockTreeGetter";
import { frameAdded, frameMoved } from "../../models";
import { usePreviewDeviceMode } from "../PreviewFlowCanvas/PreviewDeviceContext";

import styles from "./styles.module.scss";

type DropZoneBetweenBlocksProps = {
  insertIndex: number;
  total: number;
  previewEnabled: boolean;
};

export const DropZoneBetweenBlocks = memo(function DropZoneBetweenBlocks({
  insertIndex,
  previewEnabled,
}: DropZoneBetweenBlocksProps) {
  const { getNodes } = usePageBlockTreeGetter();
  const qubixMode = usePreviewDeviceMode();
  const addFrame = useUnit(frameAdded);
  const moveFrame = useUnit(frameMoved);

  const filteredBlocks = getNodes().filter(
    (block) => !(getLayoutForMode(block.layout, qubixMode).hidden ?? false),
  );

  const targetBlock =
    insertIndex === 0
      ? null
      : insertIndex > filteredBlocks.length
        ? filteredBlocks[filteredBlocks.length - 1]
        : filteredBlocks[insertIndex - 1];

  const { isOver, isDragging, drop } = useEditorDrop({
    onComponentDrop: (componentType) => {
      addFrame({
        componentType,
        position: calculateInsertPosition({
          insertIndex,
          blocks: getNodes(),
          targetBlockId: targetBlock?.id ?? null,
        }),
      });
    },
    onLayerDrop: (ids) => {
      const blocks = getNodes();
      const basePosition = calculateInsertPosition({
        insertIndex,
        blocks,
        targetBlockId: targetBlock?.id ?? null,
      });

      if (!basePosition) {
        return;
      }

      const movableIds = sortIdsByTreeOrder(filterTopLevelSelectedIds(ids, blocks), blocks);

      movableIds.forEach((id, offset) => {
        if (basePosition.rootLevelIndex !== undefined) {
          moveFrame({
            blockId: id,
            position: { rootLevelIndex: basePosition.rootLevelIndex + offset },
          });
          return;
        }

        if (basePosition.parentBlockId !== undefined) {
          moveFrame({
            blockId: id,
            position: {
              parentBlockId: basePosition.parentBlockId,
              childIndex: (basePosition.childIndex ?? 0) + offset,
            },
          });
        }
      });
    },
  });

  if (previewEnabled) {
    return null;
  }

  return (
    <div
      ref={drop}
      className={clsx("nopan nodrag", styles.root, isDragging && styles.rootDragging)}
      style={{
        minHeight: isDragging ? (isOver ? 60 : 24) : 0,
        transition: "min-height 0.2s ease",
      }}
    >
      {isOver && isDragging && (
        <div className={styles.dropOverlay}>
          <EditorSelectionOverlay variant="hover" />
        </div>
      )}
    </div>
  );
});
