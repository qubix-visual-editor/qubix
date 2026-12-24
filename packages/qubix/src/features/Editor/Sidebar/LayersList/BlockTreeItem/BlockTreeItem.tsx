import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { useStoreMap, useUnit } from "effector-react";
import { ChevronRight, Ungroup } from "lucide-react";
import { memo } from "react";

import { getCtrlOrCmd } from "@/lib/keyModifiers";

import { useEditorSettings } from "@/shared/editorApiContext";
import { type QubixNode } from "@/validation";

import { getBlockChildren, isBlockSlot } from "../../../lib/isSlot";
import {
  $mode,
  $selectedFrames,
  frameAdded,
  frameMoved,
  frameSelected,
  frameSelectionToggled,
  frameUngrouped,
  layerTitleChanged,
} from "../../../models";
import { usePreviewScrollRequest } from "../../../PreviewArea/PreviewFlowCanvas/PreviewScrollRequestContext";
import { EditableLayerName } from "../EditableLayerName";
import { countChildren, getBlockHidden } from "../helpers";
import { openContextMenuFromEvent, useLayerActionsContextMenu } from "../LayerActionsContextMenu";
import { canUngroupLayerBlock } from "../layerActionsPolicy";
import { useLayerDnD } from "../useLayerDnD";

import styles from "./styles.module.scss";

type BlockTreeItemProps = {
  block: QubixNode;
  onHover: (id: string) => void;
  onUnhover: () => void;
  level: number;
  index: number;
  parentId: string | null;
  qubixMode: "desktop" | "mobile";
  collapsedIds: Set<string>;
  onToggleExpand: (id: string) => void;
  isLast: boolean;
};

const LAYER_INDENT_STEP_PX = 12;

export const BlockTreeItem = memo(function BlockTreeItem({
  block,
  onHover,
  onUnhover,
  level,
  index,
  parentId,
  qubixMode,
  collapsedIds,
  onToggleExpand,
}: BlockTreeItemProps) {
  const mode = useUnit($mode);
  const moveFrame = useUnit(frameMoved);
  const addFrame = useUnit(frameAdded);
  const changeLayerTitle = useUnit(layerTitleChanged);
  const selectFrame = useUnit(frameSelected);
  const ungroupFrame = useUnit(frameUngrouped);
  const { requestScrollToBlock } = usePreviewScrollRequest();
  const toggleFrameSelection = useUnit(frameSelectionToggled);
  const { layers } = useEditorSettings();
  const { openContextMenu } = useLayerActionsContextMenu();

  const isSelected = useStoreMap({
    store: $selectedFrames,
    keys: [block.id],
    fn: (selectedFrames, [id]) => id in selectedFrames,
  });
  const isGroup = isBlockSlot(block);
  const canUngroup = canUngroupLayerBlock(block);
  const slotChildren = isGroup ? getBlockChildren(block) : [];
  const hasChildren = slotChildren.length > 0;
  const isExpanded = !collapsedIds.has(block.id);
  const isHidden = getBlockHidden(block, qubixMode);
  const catalogName = layers.getName(block) || block.type;
  const blockName = block.layerTitle || catalogName;
  const childCount = hasChildren ? countChildren(block) : 0;
  const isSelectedGroup = isSelected && hasChildren;

  const dnd = useLayerDnD({
    blockId: block.id,
    isGroup,
    index,
    parentId,
    children: isGroup ? slotChildren : undefined,
    onMove: moveFrame,
    onAdd: addFrame,
  });

  const handleClick = (e: React.MouseEvent) => {
    if (getCtrlOrCmd(e.nativeEvent)) {
      e.preventDefault();
      toggleFrameSelection({ id: block.id, type: block.type });
    } else {
      selectFrame(block.id);
      requestScrollToBlock({ mode, blockId: block.id });
    }
  };

  const handleRightClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openContextMenuFromEvent(openContextMenu, block.id, e);
  };

  return (
    <div className={clsx(styles.treeItem, isSelectedGroup && styles.treeItemSelected)}>
      {dnd.isOver && dnd.dropPosition === "before" && <div className={styles.dropIndicator} />}
      <div
        className={clsx(
          styles.treeRow,
          isGroup && styles.treeRowGroup,
          isHidden && styles.treeRowHidden,
          dnd.isDragging && styles.treeRowDragging,
          dnd.isOver && dnd.dropPosition === "inside" && styles.treeRowDropInside,
          isSelected && !isSelectedGroup && styles.treeRowSelected,
          isSelectedGroup && styles.treeRowSelectedHeader,
          !isSelected && styles.treeRowUnselected,
        )}
        style={{ ["--layer-indent" as string]: `${level * LAYER_INDENT_STEP_PX}px` }}
        onClick={handleClick}
        onContextMenu={handleRightClick}
        onMouseEnter={() => onHover(block.id)}
        onMouseLeave={() => onUnhover()}
        ref={dnd.setRef}
      >
        {hasChildren ? (
          <button
            type="button"
            className={clsx(styles.expandButton, isExpanded && styles.expandButtonOpen)}
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(block.id);
            }}
            aria-label={isExpanded ? t("layers.collapse") : t("layers.expand")}
          >
            <ChevronRight className={styles.expandIcon} />
          </button>
        ) : (
          <span className={styles.expandSlot} aria-hidden />
        )}
        <div className={styles.blockIcon}>{layers.getIcon(block)}</div>
        <EditableLayerName
          displayName={blockName}
          defaultName={catalogName}
          isGroup={isGroup}
          isExpanded={isExpanded}
          childCount={childCount}
          emphasized={isSelectedGroup}
          onSave={(title) => changeLayerTitle({ id: block.id, title })}
        />
        {canUngroup && hasChildren && (
          <button
            type="button"
            className={styles.ungroupButton}
            title={t("layers.ungroup")}
            aria-label={t("layers.ungroup")}
            onClick={(e) => {
              e.stopPropagation();
              ungroupFrame(block.id);
            }}
          >
            <Ungroup className={styles.ungroupIcon} />
          </button>
        )}
      </div>
      {hasChildren && isExpanded && (
        <div className={styles.childrenList}>
          {slotChildren.map((child, childIndex) => (
            <BlockTreeItem
              key={child.id}
              block={child}
              onHover={onHover}
              onUnhover={onUnhover}
              level={level + 1}
              index={childIndex}
              parentId={block.id}
              qubixMode={qubixMode}
              collapsedIds={collapsedIds}
              onToggleExpand={onToggleExpand}
              isLast={childIndex === slotChildren.length - 1}
            />
          ))}
        </div>
      )}
      {/* eslint-disable-next-line react-hooks/refs */}
      {dnd.isOver && dnd.dropPosition === "after" && <div className={styles.dropIndicator} />}
      {hasChildren && !isExpanded && <div className={styles.hiddenPlaceholder} />}
    </div>
  );
});
