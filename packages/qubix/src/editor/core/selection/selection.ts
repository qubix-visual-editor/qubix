import { walkBlockTree } from "../../../document/blockTreeTraversal";
import { activeCanvas, canvasFor, locate } from "../../../document/canvas";
import { getBlockChildren } from "../../../document/isSlot";
import { findBlockById } from "../../../document/tree/treeUtils";

import type { PageConfig, QubixNode } from "../../../validation";

export function isToggleSelect(event: { metaKey: boolean; ctrlKey: boolean }) {
  return event.metaKey || event.ctrlKey;
}

export function treeOrderIds(blocks: QubixNode[], ids: string[]) {
  const wanted = new Set(ids);
  const ordered: string[] = [];

  walkBlockTree(blocks, ({ block }) => {
    if (wanted.has(block.id)) {
      ordered.push(block.id);
    }
  });

  return ordered;
}

export function topLevelSelectedIds(blocks: QubixNode[], ids: string[]) {
  const wanted = new Set(ids);

  return ids.filter((id) => {
    let location = findBlockById(blocks, id);

    if (!location) {
      return false;
    }

    while (location.parent) {
      if (wanted.has(location.parent.id)) {
        return false;
      }

      location = findBlockById(blocks, location.parent.id);

      if (!location) {
        break;
      }
    }

    return true;
  });
}

export function movableSelectedIds(config: PageConfig, ids: string[]) {
  if (!ids.length) {
    return [];
  }

  const first = locate(config, ids[0]);

  if (!first || ids.some((id) => locate(config, id)?.modalId !== first.modalId)) {
    return [];
  }

  const blocks = canvasFor(config, first.modalId).blocks;

  return treeOrderIds(blocks, topLevelSelectedIds(blocks, ids));
}

export function selectionForDrag(selectedIds: string[], id: string) {
  return selectedIds.includes(id) && selectedIds.length > 1 ? selectedIds : [id];
}

export function selectionSameType(config: PageConfig, ids: string[]) {
  const types = ids
    .map((id) => locate(config, id)?.block.type)
    .filter((type): type is string => !!type);

  return types.length === ids.length && types.length > 0 && new Set(types).size === 1;
}

export function editableSelectedIds(config: PageConfig, ids: string[], active?: string) {
  if (ids.length > 1) {
    return selectionSameType(config, ids) ? ids : [];
  }

  if (ids.length === 1) {
    return ids;
  }

  return active ? [active] : [];
}

export function canvasBlockIds(blocks: QubixNode[]) {
  const ids: string[] = [];

  walkBlockTree(blocks, ({ block }) => {
    ids.push(block.id);
  });

  return ids;
}

export function neighborBlockId(
  config: PageConfig,
  openedModalId: string | null,
  current: string | undefined,
  delta: 1 | -1,
) {
  const ids = canvasBlockIds(activeCanvas(config, openedModalId).blocks);

  if (!ids.length) {
    return undefined;
  }

  if (!current) {
    return delta > 0 ? ids[0] : ids.at(-1);
  }

  const index = ids.indexOf(current);

  if (index < 0) {
    return ids[0];
  }

  return ids[index + delta];
}

export function firstChildId(block: QubixNode | undefined) {
  return block ? getBlockChildren(block)[0]?.id : undefined;
}
