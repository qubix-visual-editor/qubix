import { type PageConfig } from "@/validation";

import { getBlockChildren, isBlockSlot } from "../../isSlot";
import { findBlockById } from "../treeUtils";

import { updateParentSlotsInConfig } from "./parentSlots";

export function ungroupFrame(config: PageConfig, groupBlockId: string): PageConfig {
  const location = findBlockById(config.blocks, groupBlockId);

  if (!location) return config;

  const groupBlock = location.block;

  if (groupBlock.type !== "box") return config;

  const children = getBlockChildren(groupBlock);

  if (location.parent) {
    if (!isBlockSlot(location.parent)) return config;

    const parentSlots = getBlockChildren(location.parent);
    const groupIndex = parentSlots.findIndex((slot) => slot.id === groupBlockId);

    if (groupIndex === -1) return config;

    const newParentSlots = [
      ...parentSlots.slice(0, groupIndex),
      ...children,
      ...parentSlots.slice(groupIndex + 1),
    ];

    return updateParentSlotsInConfig(config, location.parent.id, newParentSlots);
  }

  const newBlocks = [
    ...config.blocks.slice(0, location.index),
    ...children,
    ...config.blocks.slice(location.index + 1),
  ];

  return {
    ...config,
    blocks: newBlocks,
  };
}
