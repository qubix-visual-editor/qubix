import { type PageConfig, type QubixNode } from "@/validation";

import { getBlockChildren, isBlockSlot } from "../isSlot";

import { deepCloneBlock } from "./cloneUtils";
import { updateParentSlotsInConfig } from "./parentSlots";
import { findBlockById } from "./treeUtils";

type InsertTemplateParams = {
  kind?: "section" | "page";
  blocks: QubixNode[];
  selectedBlockId?: string;
  side?: "before" | "after" | "inside";
};

export function insertTemplate(
  config: PageConfig,
  { kind = "section", blocks, selectedBlockId, side = "after" }: InsertTemplateParams,
): PageConfig {
  if (blocks.length === 0) {
    return config;
  }

  const templateBlocks = blocks.map(deepCloneBlock);

  if (kind === "page") {
    return {
      ...config,
      blocks: templateBlocks,
    };
  }

  const location = selectedBlockId ? findBlockById(config.blocks, selectedBlockId) : undefined;

  if (!location) {
    return {
      ...config,
      blocks: [...config.blocks, ...templateBlocks],
    };
  }

  if (side === "inside") {
    if (!isBlockSlot(location.block)) return config;

    return updateParentSlotsInConfig(config, location.block.id, [
      ...getBlockChildren(location.block),
      ...templateBlocks,
    ]);
  }

  const nextBlocks = [...location.siblings];

  nextBlocks.splice(location.index + (side === "after" ? 1 : 0), 0, ...templateBlocks);

  return location.parent
    ? updateParentSlotsInConfig(config, location.parent.id, nextBlocks)
    : { ...config, blocks: nextBlocks };
}
