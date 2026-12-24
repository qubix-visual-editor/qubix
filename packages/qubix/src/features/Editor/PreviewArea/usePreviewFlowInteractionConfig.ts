export function usePreviewFlowInteractionConfig({
  isEditorDragActive,
}: {
  isEditorDragActive: boolean;
}) {
  return {
    panOnScroll: !isEditorDragActive,
    panOnDrag: isEditorDragActive ? false : [1, 2],
    zoomOnScroll: false,
    zoomOnPinch: !isEditorDragActive,
    zoomOnDoubleClick: !isEditorDragActive,
  };
}
