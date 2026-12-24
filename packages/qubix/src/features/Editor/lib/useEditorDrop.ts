import { useDrop, type DropTargetMonitor } from "react-dnd";

import { getLayerDragIds, type EditorDragItem } from "./layerDnDTypes";

type UseEditorDropConfig = {
  onComponentDrop: (componentType: string) => void;
  onLayerDrop?: (ids: string[]) => void;
  accept?: string[];
  collectOptions?: {
    shallow?: boolean;
    checkCurrentLayer?: boolean;
    currentBlockId?: string;
  };
};

type UseEditorDropResult = {
  isOver: boolean;
  isDragging: boolean;
  drop: (element: HTMLElement | null) => void;
};

export function useEditorDrop(config: UseEditorDropConfig): UseEditorDropResult {
  const {
    onComponentDrop,
    onLayerDrop,
    accept = ["component", "layer"],
    collectOptions = {},
  } = config;

  const { shallow, checkCurrentLayer, currentBlockId } = collectOptions;

  const [{ isOver, isDragging }, drop] = useDrop(
    () => ({
      accept,
      drop: (item: EditorDragItem, monitor: DropTargetMonitor) => {
        if (item.type === "layer") {
          const dragIds = getLayerDragIds(item);

          if (checkCurrentLayer && currentBlockId && dragIds.includes(currentBlockId)) {
            return;
          }
        }

        if (shallow && !monitor.isOver({ shallow: true })) {
          return;
        }

        if (item.type === "component") {
          onComponentDrop(item.componentType);
        } else if (item.type === "layer" && onLayerDrop) {
          onLayerDrop(getLayerDragIds(item));
        }
      },
      collect: (monitor: DropTargetMonitor) => {
        const item = monitor.getItem() as EditorDragItem | null | undefined;
        const dragIds = item?.type === "layer" ? getLayerDragIds(item) : [];
        const isCurrentLayer =
          checkCurrentLayer &&
          currentBlockId != null &&
          item?.type === "layer" &&
          dragIds.includes(currentBlockId);

        const isOverValue = shallow ? monitor.isOver({ shallow: true }) : monitor.isOver();

        const isDraggingValue = !isCurrentLayer && accept.includes(monitor.getItemType() as string);

        return {
          isOver: isOverValue,
          isDragging: isDraggingValue,
        };
      },
    }),
    [onComponentDrop, onLayerDrop, accept, shallow, checkCurrentLayer, currentBlockId],
  );

  return { isOver, isDragging, drop };
}
