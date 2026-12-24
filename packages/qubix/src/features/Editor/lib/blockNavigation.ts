import { type QubixNode } from "@/validation";

import { getBlockChildren } from "./isSlot";
import { findBlockById, getAllBlocks } from "./pageConfigReducers/treeUtils";

/**
 * Returns all blocks in depth-first tree traversal order
 */
const getAllBlocksInOrder = (blocks: QubixNode[]): QubixNode[] => {
  return getAllBlocks(blocks);
};

/**
 * Finds the next block in depth-first tree traversal order
 */
export const getNextBlock = (blocks: QubixNode[], currentBlockId: string): QubixNode | null => {
  const allBlocks = getAllBlocksInOrder(blocks);
  const currentIndex = allBlocks.findIndex((b) => b.id === currentBlockId);

  if (currentIndex === -1 || currentIndex === allBlocks.length - 1) {
    return null;
  }

  return allBlocks[currentIndex + 1] || null;
};

/**
 * Finds the previous block in depth-first tree traversal order
 */
export const getPreviousBlock = (blocks: QubixNode[], currentBlockId: string): QubixNode | null => {
  const allBlocks = getAllBlocksInOrder(blocks);
  const currentIndex = allBlocks.findIndex((b) => b.id === currentBlockId);

  if (currentIndex <= 0) {
    return null;
  }

  return allBlocks[currentIndex - 1] || null;
};

/**
 * Finds the parent block for the given block
 */
export const getParentBlock = (blocks: QubixNode[], blockId: string): QubixNode | null => {
  const location = findBlockById(blocks, blockId);

  return location?.parent || null;
};

/**
 * Returns the first direct child of the given block, if any.
 */
export const getFirstChildBlock = (blocks: QubixNode[], blockId: string): QubixNode | null => {
  const location = findBlockById(blocks, blockId);

  if (!location) {
    return null;
  }

  const children = getBlockChildren(location.block);

  return children[0] ?? null;
};
