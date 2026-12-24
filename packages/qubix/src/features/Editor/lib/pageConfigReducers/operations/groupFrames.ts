import { type PageConfig } from "@/validation";

import { createFrameByComponentType } from "../../createFrameByComponentType";
import { getBlockChildren, isBlockSlot } from "../../isSlot";
import { filterTopLevelSelectedIds } from "../../selectionUtils";
import { findBlockById } from "../treeUtils";

import { updateParentSlotsInConfig } from "./parentSlots";

export function groupFrames(
  config: PageConfig,
  blockIds: string[],
): { config: PageConfig; groupId: string } | null {
  const topLevelIds = filterTopLevelSelectedIds(blockIds, config.blocks);

  if (topLevelIds.length < 2) {
    return null;
  }

  const locations = topLevelIds
    .map((id) => findBlockById(config.blocks, id))
    .filter((location): location is NonNullable<typeof location> => location != null);

  if (locations.length < 2) {
    return null;
  }

  const firstParentId = locations[0].parent?.id ?? null;

  if (!locations.every((location) => (location.parent?.id ?? null) === firstParentId)) {
    return null;
  }

  const sortedLocations = [...locations].sort((left, right) => left.index - right.index);
  const firstIndex = sortedLocations[0].index;
  const childBlocks = sortedLocations.map((location) => location.block);
  const groupBox = {
    ...createFrameByComponentType("box"),
    children: childBlocks,
  };
  const selectedIdSet = new Set(topLevelIds);

  if (sortedLocations[0].parent) {
    const parent = sortedLocations[0].parent;

    if (!isBlockSlot(parent)) {
      return null;
    }

    const parentSlots = getBlockChildren(parent);
    const newParentSlots = [
      ...parentSlots.slice(0, firstIndex),
      groupBox,
      ...parentSlots.slice(firstIndex).filter((slot) => !selectedIdSet.has(slot.id)),
    ];

    return {
      config: updateParentSlotsInConfig(config, parent.id, newParentSlots),
      groupId: groupBox.id,
    };
  }

  const newBlocks = [
    ...config.blocks.slice(0, firstIndex),
    groupBox,
    ...config.blocks.slice(firstIndex).filter((block) => !selectedIdSet.has(block.id)),
  ];

  return {
    config: {
      ...config,
      blocks: newBlocks,
    },
    groupId: groupBox.id,
  };
}
