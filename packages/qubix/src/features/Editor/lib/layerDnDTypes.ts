export type ComponentDragItem = {
  type: "component";
  componentType: string;
};

export type LayerDragItem = {
  type: "layer";
  id: string;
  ids: string[];
};

export type EditorDragItem = ComponentDragItem | LayerDragItem;

export type MoveFramePayload = {
  blockId: string;
  position: {
    parentBlockId?: string;
    childIndex?: number;
    rootLevelIndex?: number;
  };
};

export function getLayerDragIds(item: LayerDragItem): string[] {
  return item.ids.length > 0 ? item.ids : [item.id];
}

export function isLayerDropTargetInDraggedIds(item: LayerDragItem, targetBlockId: string): boolean {
  return getLayerDragIds(item).includes(targetBlockId);
}
