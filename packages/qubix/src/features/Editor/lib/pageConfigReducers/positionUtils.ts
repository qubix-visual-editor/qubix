import { type QubixNode } from "@/validation";

import { getBlockChildren, isBlockSlot } from "../isSlot";

import { findBlockById } from "./treeUtils";

export const calculateInsertPosition = ({
  insertIndex,
  blocks,
  targetBlockId,
}: {
  insertIndex: number;
  blocks: QubixNode[];
  targetBlockId?: string | null;
}):
  | {
      parentBlockId?: string;
      childIndex?: number;
      rootLevelIndex?: number;
    }
  | undefined => {
  // If blockId is not specified, insert at the beginning
  if (!targetBlockId || insertIndex === 0) {
    return { rootLevelIndex: 0 };
  }

  const location = findBlockById(blocks, targetBlockId);

  if (!location) {
    return undefined;
  }

  const block = location.block;
  const placement = insertIndex === 0 ? "top" : "bottom";

  if (isBlockSlot(block)) {
    if (location.parent) {
      const insertIdx = placement === "top" ? location.index : location.index + 1;

      return { parentBlockId: location.parent.id, childIndex: insertIdx };
    }

    const insertIdx = placement === "top" ? location.index : location.index + 1;

    return { rootLevelIndex: insertIdx };
  }

  if (location.parent && isBlockSlot(location.parent)) {
    const insertIdx = placement === "top" ? location.index : location.index + 1;

    return { parentBlockId: location.parent.id, childIndex: insertIdx };
  }

  if (!location.parent) {
    const insertIdx = placement === "top" ? location.index : location.index + 1;

    return { rootLevelIndex: insertIdx };
  }

  return undefined;
};

export const calculateAddPositionFromSelectedBlock = (
  blocks: QubixNode[],
  selectedBlockId: string,
):
  | {
      parentBlockId?: string;
      childIndex?: number;
      rootLevelIndex?: number;
    }
  | undefined => {
  const location = findBlockById(blocks, selectedBlockId);

  if (!location) {
    return undefined;
  }

  if (isBlockSlot(location.block)) {
    return {
      parentBlockId: location.block.id,
      childIndex: getBlockChildren(location.block).length,
    };
  }

  return calculateInsertPosition({
    insertIndex: 1,
    blocks,
    targetBlockId: selectedBlockId,
  });
};

export const getBlockPathToRoot = (blockId: string, blocks: QubixNode[]): QubixNode[] => {
  const path: QubixNode[] = [];
  let currentId: string | null = blockId;

  while (currentId) {
    const location = findBlockById(blocks, currentId);

    if (!location || !location.parent) break;

    path.unshift(location.parent);
    currentId = location.parent.id;
  }

  return path;
};
