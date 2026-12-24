import { useDragLayer } from "react-dnd";

export function useExternalEditorDragActive() {
  return useDragLayer((monitor) => {
    if (!monitor.isDragging()) {
      return false;
    }

    const itemType = monitor.getItemType();

    return itemType === "component" || itemType === "layer";
  });
}
