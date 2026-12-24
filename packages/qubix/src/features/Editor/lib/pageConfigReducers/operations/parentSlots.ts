import { normalizeSlotChildLayerTitles } from "@/lib/normalizeSlotChildLayerTitles";

import { type QubixNode, type PageConfig } from "@/validation";

import { getBlockChildren, isBlockSlot } from "../../isSlot";
import { findBlockById, updateBlockInTree } from "../treeUtils";

import type { BlockLocation } from "../types";

export function updateParentSlots(parent: QubixNode, slots: QubixNode[]): QubixNode {
  const normalizedSlots = normalizeSlotChildLayerTitles(parent, slots);

  return {
    ...parent,
    children: normalizedSlots,
  };
}

export function updateParentSlotsInConfig(
  config: PageConfig,
  parentId: string,
  nextSlots: QubixNode[],
): PageConfig {
  return {
    ...config,
    blocks: updateBlockInTree(config.blocks, parentId, (block) => {
      if (!isBlockSlot(block)) {
        return block;
      }

      return updateParentSlots(block, nextSlots);
    }),
  };
}

export function insertIntoParentSlots(
  config: PageConfig,
  parentId: string,
  block: QubixNode,
  insertIndex?: number,
): PageConfig | null {
  const parentLocation = findBlockById(config.blocks, parentId);
  if (!parentLocation || !isBlockSlot(parentLocation.block)) {
    return null;
  }

  const parentSlots = getBlockChildren(parentLocation.block);
  const normalizedIndex =
    insertIndex === undefined
      ? parentSlots.length
      : Math.min(Math.max(insertIndex, 0), parentSlots.length);
  const nextSlots = [
    ...parentSlots.slice(0, normalizedIndex),
    block,
    ...parentSlots.slice(normalizedIndex),
  ];

  return updateParentSlotsInConfig(config, parentId, nextSlots);
}

export function insertAfterBlockLocation(
  config: PageConfig,
  location: BlockLocation,
  block: QubixNode,
): PageConfig {
  if (location.parent) {
    if (!isBlockSlot(location.parent)) {
      return config;
    }

    const parentSlots = getBlockChildren(location.parent);
    const currentIndex = parentSlots.findIndex((slot) => slot.id === location.block.id);

    if (currentIndex === -1) {
      return config;
    }

    return insertIntoParentSlots(config, location.parent.id, block, currentIndex + 1) ?? config;
  }

  const nextBlocks = [...config.blocks];
  nextBlocks.splice(location.index + 1, 0, block);

  return {
    ...config,
    blocks: nextBlocks,
  };
}

export function moveSiblingInConfig(
  config: PageConfig,
  blockId: string,
  direction: -1 | 1,
): PageConfig {
  const location = findBlockById(config.blocks, blockId);

  if (!location) {
    return config;
  }

  if (location.parent) {
    if (!isBlockSlot(location.parent)) {
      return config;
    }

    const parentSlots = getBlockChildren(location.parent);
    const currentIndex = parentSlots.findIndex((slot) => slot.id === blockId);
    const targetIndex = currentIndex + direction;

    if (currentIndex === -1 || targetIndex < 0 || targetIndex >= parentSlots.length) {
      return config;
    }

    const nextSlots = [...parentSlots];
    [nextSlots[currentIndex], nextSlots[targetIndex]] = [
      nextSlots[targetIndex],
      nextSlots[currentIndex],
    ];

    return updateParentSlotsInConfig(config, location.parent.id, nextSlots);
  }

  const targetIndex = location.index + direction;

  if (location.index === -1 || targetIndex < 0 || targetIndex >= location.siblings.length) {
    return config;
  }

  const nextSiblings = [...location.siblings];
  [nextSiblings[location.index], nextSiblings[targetIndex]] = [
    nextSiblings[targetIndex],
    nextSiblings[location.index],
  ];

  return {
    ...config,
    blocks: nextSiblings,
  };
}
