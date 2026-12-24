import { type QubixNode, type PageConfig } from "@/validation";

import { getBlockChildren, isBlockSlot } from "../../isSlot";
import { findBlockById, removeBlockFromTree } from "../treeUtils";

import { insertIntoParentSlots, updateParentSlotsInConfig } from "./parentSlots";

/**
 * Checks whether a block is a descendant of another block (recursively)
 */
function isBlockDescendant(blocks: QubixNode[], ancestorId: string, descendantId: string): boolean {
  const ancestorLocation = findBlockById(blocks, ancestorId);
  if (!ancestorLocation) return false;

  const ancestorBlock = ancestorLocation.block;
  const children = getBlockChildren(ancestorBlock);

  if (children.length === 0) return false;

  // Check direct children
  if (children.some((child) => child.id === descendantId)) {
    return true;
  }

  // Recursively check children
  return children.some((child) => isBlockDescendant(blocks, child.id, descendantId));
}

/**
 * Moves a block to a new position
 */
export function moveFrame(
  config: PageConfig,
  blockId: string,
  position: {
    parentBlockId?: string;
    childIndex?: number;
    rootLevelIndex?: number;
  },
): PageConfig {
  // Find the block being moved
  const blockLocation = findBlockById(config.blocks, blockId);

  if (!blockLocation) return config;

  const blockToMove = blockLocation.block;

  // Validate cyclic moves
  // 1. Cannot move a block into itself
  if (position.parentBlockId === blockId) {
    return config;
  }

  // 2. Cannot move a block into its own descendant
  if (position.parentBlockId) {
    const targetLocation = findBlockById(config.blocks, position.parentBlockId);

    if (targetLocation) {
      // Check whether the target block is a descendant of the block being moved
      if (isBlockDescendant(config.blocks, blockId, position.parentBlockId)) {
        return config;
      }
    }
  }

  // 3. When moving to root level, check we are not moving into a descendant
  if (position.rootLevelIndex !== undefined) {
    // Find the block to insert after (if any)
    const allRootBlocks = config.blocks;

    if (position.rootLevelIndex < allRootBlocks.length) {
      const targetBlock = allRootBlocks[position.rootLevelIndex];

      if (isBlockDescendant(config.blocks, blockId, targetBlock.id)) {
        return config;
      }
    }
  }

  // Determine whether the block needs to be ungrouped
  const needsUngroup =
    blockLocation.parent &&
    isBlockSlot(blockLocation.parent) &&
    position.parentBlockId !== blockLocation.parent.id;

  // Ungroup if needed
  let configAfterUngroup = config;

  if (needsUngroup) {
    // Remove the block from the slot container (similar to ungroupFrame, but without insertion)
    const slotParent = blockLocation.parent;

    if (!slotParent) {
      return config;
    }

    configAfterUngroup = {
      ...config,
      blocks: updateParentSlotsInConfig(
        config,
        slotParent.id,
        getBlockChildren(slotParent).filter((child) => child.id !== blockId),
      ).blocks,
    };
  }

  // Remove the block from its current location
  const configWithoutBlock = {
    ...configAfterUngroup,
    blocks: removeBlockFromTree(configAfterUngroup.blocks, blockId),
  };

  // Insert the block in the new location (uses addFrame logic)
  if (position.rootLevelIndex !== undefined) {
    const newBlocks = [...configWithoutBlock.blocks];

    newBlocks.splice(position.rootLevelIndex, 0, blockToMove);

    return {
      ...configWithoutBlock,
      blocks: newBlocks,
    };
  }

  const { parentBlockId, childIndex } = position;

  if (!parentBlockId) {
    // No parent specified, append to root
    return {
      ...configWithoutBlock,
      blocks: [...configWithoutBlock.blocks, blockToMove],
    };
  }

  const insertedConfig = insertIntoParentSlots(
    configWithoutBlock,
    parentBlockId,
    blockToMove,
    childIndex,
  );

  if (insertedConfig) {
    return insertedConfig;
  }

  return {
    ...configWithoutBlock,
    blocks: [...configWithoutBlock.blocks, blockToMove],
  };
}
