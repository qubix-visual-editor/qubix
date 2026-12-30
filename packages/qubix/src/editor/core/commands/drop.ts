import { changeCanvas } from "../../../document/canvas";
import { deleteFrame } from "../../../document/tree/deleteFrame";
import { updateBlockInTree } from "../../../document/tree/treeUtils";

import { prepareDrop, type PreparedDrop, type Target } from "./dropPosition";

import type { EditorDragItem } from "../../../document/layerDnDTypes";
import type { PageConfig, QubixNode } from "../../../validation";

export { positionFor, type Target } from "./dropPosition";

type CreateBlock = (type: string) => QubixNode;

export function applyPreparedDrop(drop: PreparedDrop, create: CreateBlock) {
  const { config, item, modalId, position, moving } = drop;
  const nodes =
    item.type === "component" ? [create(item.componentType)] : moving.map(({ block }) => block);
  const next = changeCanvas(config, modalId, (canvas) => {
    const { blocks } = moving.reduce(
      (current, { block }) => deleteFrame(current, block.id),
      canvas,
    );
    const { parentBlockId, childIndex, rootLevelIndex } = position;

    if (!parentBlockId) {
      const updated = [...blocks];

      updated.splice(rootLevelIndex ?? blocks.length, 0, ...nodes);

      return { ...canvas, blocks: updated };
    }

    const updated = updateBlockInTree(blocks, parentBlockId, (parent) => {
      const children = [...(parent.children ?? [])];

      children.splice(childIndex ?? children.length, 0, ...nodes);

      return { ...parent, children };
    });

    return { ...canvas, blocks: updated };
  });

  return { next, id: item.type === "layer" ? item.id : nodes[0].id };
}

export function applyDrop(
  config: PageConfig,
  item: EditorDragItem,
  target: Target,
  create: CreateBlock,
) {
  const drop = prepareDrop(config, item, target);

  return drop && applyPreparedDrop(drop, create);
}
