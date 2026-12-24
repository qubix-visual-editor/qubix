import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { useUnit } from "effector-react";
import { FolderOpen } from "lucide-react";
import { useRef } from "react";
import { useDrop } from "react-dnd";

import { type ComponentDragItem } from "../../lib/layerDnDTypes";
import { useBlockClipboardActions } from "../../lib/useBlockClipboardActions";
import { useBlockDeleteAction } from "../../lib/useBlockDeleteAction";
import {
  $activeModalId,
  $activeSelectedFrameId,
  $mode,
  $pageBlockTree,
  $selectedFrame,
  $selectedFrameIds,
  frameAdded,
  frameDeleted,
  frameHovered,
  framesPasted,
  frameUnhovered,
} from "../../models";

import { BlockTreeItem } from "./BlockTreeItem";

import styles from "./styles.module.scss";

type LayersListProps = {
  collapsedIds: Set<string>;
  onToggleExpand: (id: string) => void;
};

export function LayersList({ collapsedIds, onToggleExpand }: LayersListProps) {
  const blocks = useUnit($pageBlockTree);
  const activeModalId = useUnit($activeModalId);
  const selectedFrameIds = useUnit($selectedFrameIds);
  const activeSelectedFrameId = useUnit($activeSelectedFrameId);
  const selectedFrame = useUnit($selectedFrame);
  const mode = useUnit($mode);
  const hoverFrame = useUnit(frameHovered);
  const unhoverFrame = useUnit(frameUnhovered);
  const pasteFrames = useUnit(framesPasted);
  const deleteFrame = useUnit(frameDeleted);
  const addFrame = useUnit(frameAdded);

  const layersListRef = useRef<HTMLDivElement>(null);
  const isEmpty = blocks.length === 0;

  const [{ isOver }, drop] = useDrop(
    () => ({
      accept: "component",
      canDrop: () => isEmpty,
      drop: (item: ComponentDragItem, monitor) => {
        if (monitor.didDrop() || !isEmpty) {
          return;
        }

        addFrame({
          componentType: item.componentType,
          position: { rootLevelIndex: 0 },
        });
      },
      collect: (monitor) => ({
        isOver: monitor.isOver({ shallow: true }) && monitor.canDrop(),
      }),
    }),
    [addFrame, isEmpty],
  );

  useBlockClipboardActions({
    selectedFrame,
    selectedFrameId: activeSelectedFrameId || null,
    pasteFrames,
    ignorePageConfig: true,
    areaRef: layersListRef,
  });

  useBlockDeleteAction({
    selectedFrameIds,
    deleteFrame,
    pageBlocks: blocks,
    areaRef: layersListRef,
  });

  const qubixMode = mode;

  return (
    <div
      ref={(node) => {
        layersListRef.current = node;
        drop(node);
      }}
      className={styles.root}
      tabIndex={0}
    >
      {isEmpty ? (
        <div className={clsx(styles.emptyState, isOver && styles.emptyStateDropOver)}>
          <div className={styles.emptyIconWrap}>
            <FolderOpen className={styles.emptyIcon} />
          </div>
          <h3 className={styles.emptyTitle}>{t("layers.emptyTitle")}</h3>
          <p className={styles.emptyDescription}>
            {activeModalId ? t("layers.emptyModal") : t("layers.emptyPage")}
          </p>
        </div>
      ) : (
        blocks.map((block, index) => (
          <BlockTreeItem
            key={block.id}
            block={block}
            onHover={hoverFrame}
            onUnhover={unhoverFrame}
            level={0}
            index={index}
            parentId={null}
            qubixMode={qubixMode}
            collapsedIds={collapsedIds}
            onToggleExpand={onToggleExpand}
            isLast={index === blocks.length - 1}
          />
        ))
      )}
    </div>
  );
}
