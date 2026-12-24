import { getSlotChildTitlePrefix } from "./slotChildTitles";

import type { QubixNode } from "@/validation";

export function normalizeSlotChildLayerTitles(parent: QubixNode, slots: QubixNode[]): QubixNode[] {
  const prefix = getSlotChildTitlePrefix(parent.type);

  if (!prefix) {
    return slots;
  }

  return slots.map((slot, index) => {
    if (slot.type !== "box" || slot.layerTitle) {
      return slot;
    }

    return {
      ...slot,
      layerTitle: `${prefix} ${index + 1}`,
    };
  });
}

export function applySlotChildLayerTitles<Block extends QubixNode>(block: Block): Block {
  if (!block.children?.length) {
    return block;
  }

  return {
    ...block,
    children: normalizeSlotChildLayerTitles(block, block.children),
  };
}
