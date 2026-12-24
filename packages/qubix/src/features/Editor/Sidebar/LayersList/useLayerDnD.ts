import { type EventPayload } from "effector";
import { useProvidedScope } from "effector-react";
import { useCallback, useRef, useState } from "react";
import { useDrag, useDrop } from "react-dnd";

import { type QubixNode } from "@/validation";

import {
  getLayerDragIds,
  isLayerDropTargetInDraggedIds,
  type ComponentDragItem,
  type EditorDragItem,
  type LayerDragItem,
  type MoveFramePayload,
} from "../../lib/layerDnDTypes";
import { findBlockById } from "../../lib/pageConfigReducers";
import {
  getLayerMoveTargetIds,
  moveFramesBeforeOrAfter,
  moveFramesIntoGroup,
} from "../../lib/selectionUtils";
import { usePageBlockTreeGetter } from "../../lib/usePageBlockTreeGetter";
import { $selectedFrameIds, type frameAdded } from "../../models";

import { type DropPosition } from "./types";

type UseLayerDnDOptions = {
  blockId: string;
  isGroup: boolean;
  index: number;
  parentId: string | null;
  children?: QubixNode[];
  onMove: (payload: MoveFramePayload) => void;
  onAdd: (payload: EventPayload<typeof frameAdded>) => void;
};

function isComponentDragItem(item: EditorDragItem): item is ComponentDragItem {
  return item.type === "component";
}

function isLayerDragItem(item: EditorDragItem): item is LayerDragItem {
  return item.type === "layer";
}

export function useLayerDnD({
  blockId,
  isGroup,
  index,
  parentId,
  onMove,
  onAdd,
}: UseLayerDnDOptions) {
  const scope = useProvidedScope();
  const { getNodes } = usePageBlockTreeGetter();
  const elementRef = useRef<HTMLDivElement>(null);
  const lastDropPos = useRef<DropPosition>(null);
  const [dropPosition, setDropPosition] = useState<DropPosition>(null);

  const getDragIds = useCallback(() => {
    const selectedFrameIds = scope?.getState($selectedFrameIds) ?? [];

    return getLayerMoveTargetIds(selectedFrameIds, blockId);
  }, [blockId, scope]);

  const computeDropPosition = useCallback(
    (clientY: number): DropPosition => {
      const el = elementRef.current;

      if (!el) return null;

      const rect = el.getBoundingClientRect();
      const y = clientY - rect.top;
      const h = rect.height;

      if (isGroup) {
        if (y < h * 0.25) return "before";
        if (y > h * 0.75) return "after";
        return "inside";
      }

      return y < h * 0.5 ? "before" : "after";
    },
    [isGroup],
  );

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: "layer",
      item: (): LayerDragItem => ({
        type: "layer",
        id: blockId,
        ids: getDragIds(),
      }),
      collect: (monitor) => ({ isDragging: monitor.isDragging() }),
    }),
    [blockId, getDragIds],
  );

  const [{ isOver }, drop] = useDrop<EditorDragItem, void, { isOver: boolean }>(
    () => ({
      accept: ["layer", "component"],
      hover: (item, monitor) => {
        if (
          (isLayerDragItem(item) && isLayerDropTargetInDraggedIds(item, blockId)) ||
          !monitor.isOver({ shallow: true })
        ) {
          if (lastDropPos.current !== null) {
            lastDropPos.current = null;
            setDropPosition(null);
          }
          return;
        }

        const offset = monitor.getClientOffset();

        if (!offset) return;

        const pos = computeDropPosition(offset.y);

        if (pos !== lastDropPos.current) {
          lastDropPos.current = pos;
          setDropPosition(pos);
        }
      },
      collect: (monitor) => ({
        isOver: monitor.isOver({ shallow: true }),
      }),
      drop: (item, monitor) => {
        if (monitor.didDrop()) return;

        const offset = monitor.getClientOffset();

        if (!offset) return;

        const pos = computeDropPosition(offset.y);

        if (!pos) return;

        if (isComponentDragItem(item)) {
          if (pos === "inside" && isGroup) {
            const childCount = findBlockById(getNodes(), blockId)?.block.children?.length ?? 0;

            onAdd({
              componentType: item.componentType,
              position: {
                parentBlockId: blockId,
                childIndex: childCount,
              },
            });
            return;
          }

          if (pos === "before" || pos === "after") {
            const insertIndex = pos === "before" ? index : index + 1;

            onAdd({
              componentType: item.componentType,
              position: parentId
                ? { parentBlockId: parentId, childIndex: insertIndex }
                : { rootLevelIndex: insertIndex },
            });
          }

          return;
        }

        if (isLayerDropTargetInDraggedIds(item, blockId)) return;

        const dragIdsToMove = getLayerDragIds(item);
        const blocks = getNodes();

        if (pos === "inside" && isGroup) {
          moveFramesIntoGroup(onMove, dragIdsToMove, blocks, blockId);
          return;
        }

        if (pos === "before" || pos === "after") {
          moveFramesBeforeOrAfter(onMove, dragIdsToMove, blocks, index, parentId, pos);
        }
      },
    }),
    [blockId, index, parentId, isGroup, getNodes, computeDropPosition, onMove, onAdd],
  );

  const activeDropPosition = isOver ? dropPosition : null;

  const setRef = useCallback(
    (node: HTMLDivElement | null) => {
      elementRef.current = node;
      drag(drop(node));
    },
    [drag, drop],
  );

  return { isDragging, isOver, dropPosition: activeDropPosition, setRef };
}
