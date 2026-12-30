import { walkBlockTree } from "../../../document/blockTreeTraversal";
import { canvasFor } from "../../../document/canvas";
import { isBlockSlot } from "../../../document/isSlot";
import { findBlockById } from "../../../document/tree/treeUtils";

import type { EditorDragItem, LayerDragItem } from "../../../document/layerDnDTypes";
import type { BlockLocation } from "../../../document/tree/types";
import type { PageConfig, QubixNode } from "../../../validation";

export type Target = {
  modalId?: string;
  id?: string;
  side: "before" | "after" | "inside";
  tree?: boolean;
  visibleIds?: string[];
};

export type DropPosition = {
  parentBlockId?: string;
  childIndex?: number;
  rootLevelIndex?: number;
};

function containsPath(ancestor: BlockLocation, target: BlockLocation) {
  return ancestor.path.every((part, index) => target.path[index] === part);
}

// Traverse only the target canvas. A missing source also rules out cross-modal moves.
function movingLayers(blocks: QubixNode[], item: LayerDragItem) {
  const remaining = new Set(item.ids.length ? item.ids : [item.id]);
  const moving: BlockLocation[] = [];

  walkBlockTree(blocks, (location) => {
    if (!remaining.delete(location.block.id)) {
      return;
    }

    // In depth-first order only the last selected ancestor can contain this row.
    const previous = moving.at(-1);

    if (!previous || !containsPath(previous, location)) {
      moving.push(location);
    }

    return remaining.size === 0;
  });

  return remaining.size ? undefined : moving;
}

function dropIndex(target: Target, siblings: QubixNode[], dest: BlockLocation | null) {
  const { side, tree, visibleIds } = target;
  const visible = !tree && visibleIds ? new Set(visibleIds) : undefined;

  if (side === "inside") {
    if (!visible?.size) {
      return siblings.length;
    }

    for (let i = siblings.length - 1; i >= 0; i--) {
      if (visible.has(siblings[i].id)) {
        return i + 1;
      }
    }

    return siblings.length;
  }

  const index = dest?.index ?? 0;

  if (side === "before") {
    return index;
  }

  // After A and before C share a slot even if B is hidden between them.
  if (dest && visible?.has(dest.block.id)) {
    const next = siblings.findIndex((block, i) => i > index && visible.has(block.id));

    if (next >= 0) {
      return next;
    }
  }

  return index + 1;
}

export function prepareDrop(config: PageConfig, item: EditorDragItem, target: Target) {
  const { modalId, id, side } = target;

  if (modalId && !config.modals?.[modalId]) {
    return;
  }

  const { blocks } = canvasFor(config, modalId);
  const dest = id ? findBlockById(blocks, id) : null;

  if (id && !dest) {
    return;
  }

  if (side === "inside" && dest && !isBlockSlot(dest.block)) {
    return;
  }

  const parent = side === "inside" ? dest?.block : dest?.parent;
  const siblings = parent?.children ?? blocks;
  const moving = item.type === "layer" ? movingLayers(blocks, item) : [];

  if (!moving || (dest && moving.some((source) => containsPath(source, dest)))) {
    return;
  }

  const beforeRemoval = dropIndex(target, siblings, dest);
  const removedBefore = moving.filter(
    (source) => source.siblings === siblings && source.index < beforeRemoval,
  );
  const index = beforeRemoval - removedBefore.length;

  if (
    moving.length &&
    moving.every(
      (source, offset) => source.siblings === siblings && source.index === index + offset,
    )
  ) {
    return;
  }

  const position: DropPosition = parent
    ? { parentBlockId: parent.id, childIndex: index }
    : { rootLevelIndex: index };

  return { config, item, modalId, position, moving };
}

export type PreparedDrop = NonNullable<ReturnType<typeof prepareDrop>>;

export function positionFor(config: PageConfig, item: EditorDragItem, target: Target) {
  return prepareDrop(config, item, target)?.position;
}
