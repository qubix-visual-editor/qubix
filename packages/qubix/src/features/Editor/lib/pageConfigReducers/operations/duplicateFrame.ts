import { type QubixNode, type PageConfig } from "@/validation";

import { isBlockSlot } from "../../isSlot";
import { deepCloneBlock } from "../cloneUtils";
import { findBlockById } from "../treeUtils";

import { insertAfterBlockLocation } from "./parentSlots";

/**
 * Duplicates a block without nested blocks (removes children)
 */
export function duplicateFrame(config: PageConfig, blockId: string): PageConfig {
  const location = findBlockById(config.blocks, blockId);

  if (!location) return config;

  const blockToDuplicate = location.block;

  // Create a copy without children
  const duplicatedBlock: QubixNode = {
    ...deepCloneBlock(blockToDuplicate),
    ...(isBlockSlot(blockToDuplicate) && { children: [] }),
  } as QubixNode;

  return insertAfterBlockLocation(config, location, duplicatedBlock);
}
