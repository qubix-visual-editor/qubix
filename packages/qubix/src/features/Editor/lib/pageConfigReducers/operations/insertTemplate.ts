import { type PageConfig, type QubixNode } from "@/validation";

import { getBlockChildren, isBlockSlot } from "../../isSlot";
import { deepCloneBlock } from "../cloneUtils";
import { findBlockById } from "../treeUtils";

import { updateParentSlotsInConfig } from "./parentSlots";

type InsertTemplateParams = {
  kind?: "section" | "page";
  blocks: QubixNode[];
  selectedBlockId?: string;
};

export function insertTemplate(
  config: PageConfig,
  { kind = "section", blocks, selectedBlockId }: InsertTemplateParams,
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

  if (!selectedBlockId) {
    return {
      ...config,
      blocks: [...config.blocks, ...templateBlocks],
    };
  }

  const location = findBlockById(config.blocks, selectedBlockId);
  if (!location) {
    return {
      ...config,
      blocks: [...config.blocks, ...templateBlocks],
    };
  }

  if (location.parent && isBlockSlot(location.parent)) {
    const siblings = getBlockChildren(location.parent);
    const insertIndex = siblings.findIndex((item) => item.id === location.block.id);
    if (insertIndex === -1) {
      return config;
    }

    const nextSlots = [
      ...siblings.slice(0, insertIndex + 1),
      ...templateBlocks,
      ...siblings.slice(insertIndex + 1),
    ];
    return updateParentSlotsInConfig(config, location.parent.id, nextSlots);
  }

  const nextBlocks = [...config.blocks];
  nextBlocks.splice(location.index + 1, 0, ...templateBlocks);
  return {
    ...config,
    blocks: nextBlocks,
  };
}
