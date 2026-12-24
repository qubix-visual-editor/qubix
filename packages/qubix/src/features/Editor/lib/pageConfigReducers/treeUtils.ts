import { type QubixNode } from "@/validation";

import { walkBlockTree } from "../blockTreeTraversal";
import { isBlockSlot } from "../isSlot";

import { type BlockLocation } from "./types";

export const findBlockById = (blocks: QubixNode[], id: string): BlockLocation | null => {
  let result: BlockLocation | null = null;

  walkBlockTree(blocks, ({ block, parent, path, siblings, index }) => {
    if (block.id !== id) {
      return false;
    }

    result = {
      block,
      parent,
      path,
      siblings,
      index,
    };

    return true;
  });

  return result;
};

export const getAllBlocks = (blocks: QubixNode[]): QubixNode[] => {
  const result: QubixNode[] = [];

  walkBlockTree(blocks, ({ block }) => {
    result.push(block);
  });

  return result;
};

export const updateBlockInTree = (
  blocks: QubixNode[],
  id: string,
  updater: (block: QubixNode) => QubixNode,
): QubixNode[] => {
  const result = updateBlockInTreeOnce(blocks, id, updater);

  return result.changed ? result.blocks : blocks;
};

type UpdateBlockInTreeResult = {
  blocks: QubixNode[];
  changed: boolean;
  found: boolean;
};

const updateBlockInTreeOnce = (
  blocks: QubixNode[],
  id: string,
  updater: (block: QubixNode) => QubixNode,
): UpdateBlockInTreeResult => {
  let changed = false;
  let found = false;

  const nextBlocks = blocks.map((block) => {
    if (found) {
      return block;
    }

    if (block.id === id) {
      found = true;
      const updatedBlock = updater(block);

      if (updatedBlock !== block) {
        changed = true;
      }

      return updatedBlock;
    }

    if (isBlockSlot(block)) {
      const blockChildren = block.children;

      if (blockChildren && blockChildren.length > 0) {
        const childResult = updateBlockInTreeOnce(blockChildren, id, updater);

        if (!childResult.found) {
          return block;
        }

        found = true;

        if (!childResult.changed) {
          return block;
        }

        changed = true;

        return {
          ...block,
          children: childResult.blocks,
        };
      }
    }

    return block;
  });

  return {
    blocks: changed ? nextBlocks : blocks,
    changed,
    found,
  };
};

export const removeBlockFromTree = (blocks: QubixNode[], id: string): QubixNode[] => {
  let changed = false;
  const nextBlocks: QubixNode[] = [];

  blocks.forEach((block) => {
    if (block.id === id) {
      changed = true;
      return;
    }

    if (isBlockSlot(block)) {
      const blockChildren = block.children;
      if (blockChildren && blockChildren.length > 0) {
        const nextChildren = removeBlockFromTree(blockChildren, id);

        if (nextChildren !== blockChildren) {
          changed = true;
          nextBlocks.push({
            ...block,
            children: nextChildren,
          });
          return;
        }
      }
    }

    nextBlocks.push(block);
  });

  return changed ? nextBlocks : blocks;
};
