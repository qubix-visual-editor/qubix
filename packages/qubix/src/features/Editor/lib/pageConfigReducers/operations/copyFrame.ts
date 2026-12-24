import { type PageConfig } from "@/validation";

import { deepCloneBlock } from "../cloneUtils";
import { findBlockById } from "../treeUtils";

import { insertAfterBlockLocation } from "./parentSlots";

export function copyFrame(config: PageConfig, blockId: string): PageConfig {
  const location = findBlockById(config.blocks, blockId);

  if (!location) return config;

  const copiedBlock = deepCloneBlock(location.block);

  return insertAfterBlockLocation(config, location, copiedBlock);
}
