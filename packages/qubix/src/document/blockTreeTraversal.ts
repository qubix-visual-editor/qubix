import { getBlockChildren } from "./isSlot";

import type { QubixNode } from "@/validation";

type TraversalNode = {
  block: QubixNode;
  parent: QubixNode | null;
  siblings: QubixNode[];
  index: number;
  path: number[];
};

export function walkBlockTree(
  blocks: QubixNode[],
  visit: (node: TraversalNode) => boolean | void,
  parent: QubixNode | null = null,
  path: number[] = [],
): boolean {
  for (let index = 0; index < blocks.length; index++) {
    const block = blocks[index];
    const currentPath = [...path, index];
    const shouldStop = visit({
      block,
      parent,
      siblings: blocks,
      index,
      path: currentPath,
    });

    if (shouldStop) {
      return true;
    }

    const children = getBlockChildren(block);

    if (children.length > 0) {
      const childStopped = walkBlockTree(children, visit, block, currentPath);

      if (childStopped) {
        return true;
      }
    }
  }

  return false;
}
