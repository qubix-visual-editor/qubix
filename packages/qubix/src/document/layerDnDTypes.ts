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
