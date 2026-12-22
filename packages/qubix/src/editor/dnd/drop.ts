import { canvasFor, changeCanvas, locate } from "../../document/canvas";
import { isBlockSlot } from "../../document/isSlot";
import { type EditorDragItem } from "../../document/layerDnDTypes";
import { deleteFrame } from "../../document/tree/deleteFrame";
import { moveFrame } from "../../document/tree/moveFrame";
import { insertIntoParentSlots } from "../../document/tree/parentSlots";
import { findBlockById } from "../../document/tree/treeUtils";
import { movableSelectedIds } from "../core/selection/selection";

import type { PageConfig, QubixNode } from "../../validation";

export type Target = { modalId?: string; id?: string; side: "before" | "after" | "inside" };

function draggedLayerIds(item: EditorDragItem) {
  if (item.type !== "layer") {
    return [];
  }
  return item.ids.length ? item.ids : [item.id];
}

export function positionFor(config: PageConfig, item: EditorDragItem, target: Target) {
  const { modalId, id, side } = target;
  if (modalId && !config.modals?.[modalId]) {
    return;
  }

  const canvas = canvasFor(config, modalId);
  const dest = id ? findBlockById(canvas.blocks, id) : null;
  if (id && !dest) {
    return;
  }
  if (side === "inside" && dest && !isBlockSlot(dest.block)) {
    return;
  }

  const parent = side === "inside" ? dest?.block : dest?.parent;
  let index =
    side === "inside"
      ? (parent?.children ?? canvas.blocks).length
      : (dest?.index ?? 0) + Number(side === "after");

  if (item.type === "layer") {
    const moving = movableSelectedIds(config, draggedLayerIds(item));
    if (
      !moving.length ||
      moving.some((movingId) => locate(config, movingId)?.modalId !== modalId) ||
      (id && moving.includes(id)) ||
      (id &&
        moving.some((movingId) => {
          const src = locate(config, movingId);
          return !!src && !!findBlockById(src.block.children ?? [], id);
        }))
    ) {
      return;
    }
    index -= moving.filter((movingId) => {
      const src = findBlockById(canvas.blocks, movingId);
      return !!src && src.parent?.id === parent?.id && src.index < index;
    }).length;
    if (moving.length === 1) {
      const src = findBlockById(canvas.blocks, moving[0]);
      if (src?.parent?.id === parent?.id && src?.index === index) {
        return;
      }
    }
  }

  return parent ? { parentBlockId: parent.id, childIndex: index } : { rootLevelIndex: index };
}

function moveLayers(
  canvas: PageConfig,
  ids: string[],
  position: { parentBlockId?: string; childIndex?: number; rootLevelIndex?: number },
) {
  const nodes = ids
    .map((id) => findBlockById(canvas.blocks, id)?.block)
    .filter((node): node is QubixNode => !!node);
  if (nodes.length !== ids.length) {
    return canvas;
  }
  if (ids.length === 1) {
    return moveFrame(canvas, ids[0], position);
  }

  let next = canvas;
  for (const id of [...ids].reverse()) {
    next = deleteFrame(next, id);
  }
  ids.forEach((_, offset) => {
    const node = nodes[offset];
    if (position.parentBlockId) {
      next =
        insertIntoParentSlots(
          next,
          position.parentBlockId,
          node,
          (position.childIndex ?? 0) + offset,
        ) ?? next;
      return;
    }
    const blocks = [...next.blocks];
    blocks.splice((position.rootLevelIndex ?? blocks.length) + offset, 0, node);
    next = { ...next, blocks };
  });
  return next;
}

export function applyDrop(
  config: PageConfig,
  item: EditorDragItem,
  target: Target,
  create: (type: string) => QubixNode,
) {
  const position = positionFor(config, item, target);
  if (!position) {
    return;
  }

  const node = item.type === "component" ? create(item.componentType) : undefined;
  const moving = item.type === "layer" ? movableSelectedIds(config, draggedLayerIds(item)) : [];
  const id = node?.id ?? (item.type === "layer" ? item.id : "");
  const next = changeCanvas(config, target.modalId, (canvas) => {
    if (!node) {
      return moveLayers(canvas, moving, position);
    }
    if (position.parentBlockId) {
      return (
        insertIntoParentSlots(canvas, position.parentBlockId, node, position.childIndex) ?? canvas
      );
    }
    const blocks = [...canvas.blocks];
    blocks.splice(position.rootLevelIndex ?? blocks.length, 0, node);
    return { ...canvas, blocks };
  });

  return { next, id };
}
