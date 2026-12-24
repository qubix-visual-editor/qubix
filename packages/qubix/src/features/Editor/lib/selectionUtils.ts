import { type QubixNode } from "@/validation";

import { type SelectedFrames } from "../models/pageConfig";

import { walkBlockTree } from "./blockTreeTraversal";
import { getBlockChildren } from "./isSlot";
import { findBlockById } from "./pageConfigReducers";

export type { SelectedFrames };

export type LayerMoveDirection = "up" | "down";

import { type MoveFramePayload } from "./layerDnDTypes";

export function filterTopLevelSelectedIds(ids: string[], blocks: QubixNode[]): string[] {
  const idSet = new Set(ids);

  return ids.filter((id) => {
    let currentId: string | null = id;

    while (currentId) {
      const location = findBlockById(blocks, currentId);

      if (!location?.parent) {
        break;
      }

      if (idSet.has(location.parent.id)) {
        return false;
      }

      currentId = location.parent.id;
    }

    return true;
  });
}

export function sortSelectedIdsForLayerMove(
  ids: string[],
  blocks: QubixNode[],
  direction: LayerMoveDirection,
): string[] {
  const topLevelIds = filterTopLevelSelectedIds(ids, blocks);

  const items = topLevelIds
    .map((id) => {
      const location = findBlockById(blocks, id);

      if (!location) {
        return null;
      }

      return {
        id,
        index: location.index,
        parentKey: location.parent?.id ?? "__root__",
      };
    })
    .filter((item): item is NonNullable<typeof item> => item != null);

  items.sort((left, right) => {
    if (left.parentKey !== right.parentKey) {
      return left.parentKey.localeCompare(right.parentKey);
    }

    return direction === "up" ? left.index - right.index : right.index - left.index;
  });

  return items.map((item) => item.id);
}

export function canMoveSelectedInDirection(
  ids: string[],
  blocks: QubixNode[],
  direction: LayerMoveDirection,
): boolean {
  return sortSelectedIdsForLayerMove(ids, blocks, direction).some((id) => {
    const location = findBlockById(blocks, id);

    if (!location) {
      return false;
    }

    if (direction === "up") {
      return location.index > 0;
    }

    return location.index < location.siblings.length - 1;
  });
}

export function getLayerMoveTargetIds(
  selectedFrameIds: string[],
  contextBlockId: string,
): string[] {
  if (selectedFrameIds.length === 0) {
    return contextBlockId ? [contextBlockId] : [];
  }

  if (selectedFrameIds.includes(contextBlockId)) {
    return selectedFrameIds;
  }

  return [contextBlockId];
}

export function isBlockDescendant(
  blocks: QubixNode[],
  ancestorId: string,
  descendantId: string,
): boolean {
  const ancestorLocation = findBlockById(blocks, ancestorId);

  if (!ancestorLocation) {
    return false;
  }

  const children = getBlockChildren(ancestorLocation.block);

  if (children.some((child) => child.id === descendantId)) {
    return true;
  }

  return children.some((child) => isBlockDescendant(blocks, child.id, descendantId));
}

export function sortIdsByTreeOrder(ids: string[], blocks: QubixNode[]): string[] {
  const idSet = new Set(ids);
  const order = new Map<string, number>();
  let index = 0;

  walkBlockTree(blocks, ({ block }) => {
    if (idSet.has(block.id)) {
      order.set(block.id, index++);
    }
  });

  return [...ids].sort((left, right) => (order.get(left) ?? 0) - (order.get(right) ?? 0));
}

export function filterIdsMovableIntoGroup(
  ids: string[],
  blocks: QubixNode[],
  targetGroupId: string,
): string[] {
  const topLevelIds = filterTopLevelSelectedIds(ids, blocks);

  return sortIdsByTreeOrder(
    topLevelIds.filter((id) => {
      if (id === targetGroupId) {
        return false;
      }

      return !isBlockDescendant(blocks, id, targetGroupId);
    }),
    blocks,
  );
}

export function moveFramesBeforeOrAfter(
  move: (payload: MoveFramePayload) => void,
  ids: string[],
  blocks: QubixNode[],
  dropIndex: number,
  dropParentId: string | null,
  position: "before" | "after",
): void {
  const movableIds = sortIdsByTreeOrder(filterTopLevelSelectedIds(ids, blocks), blocks);

  if (movableIds.length === 0) {
    return;
  }

  let targetIdx = position === "before" ? dropIndex : dropIndex + 1;

  const sameParentCountBeforeTarget = movableIds.filter((id) => {
    const location = findBlockById(blocks, id);

    if (!location) {
      return false;
    }

    const itemParentId = location.parent?.id ?? null;

    if (itemParentId !== dropParentId) {
      return false;
    }

    return location.index < targetIdx;
  }).length;

  targetIdx -= sameParentCountBeforeTarget;

  movableIds.forEach((id, offset) => {
    if (dropParentId) {
      move({
        blockId: id,
        position: {
          parentBlockId: dropParentId,
          childIndex: targetIdx + offset,
        },
      });
      return;
    }

    move({
      blockId: id,
      position: { rootLevelIndex: targetIdx + offset },
    });
  });
}

export function moveFramesIntoGroup(
  move: (payload: MoveFramePayload) => void,
  ids: string[],
  blocks: QubixNode[],
  targetGroupId: string,
  startChildIndex?: number,
): void {
  const targetLocation = findBlockById(blocks, targetGroupId);

  if (!targetLocation) {
    return;
  }

  const movableIds = filterIdsMovableIntoGroup(ids, blocks, targetGroupId);

  if (movableIds.length === 0) {
    return;
  }

  let insertIndex = startChildIndex ?? getBlockChildren(targetLocation.block).length;

  movableIds.forEach((id) => {
    move({
      blockId: id,
      position: {
        parentBlockId: targetGroupId,
        childIndex: insertIndex,
      },
    });
    insertIndex++;
  });
}
