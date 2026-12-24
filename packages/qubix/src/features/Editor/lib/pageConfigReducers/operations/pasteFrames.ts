import { type QubixNode, type PageConfig } from "@/validation";

import { patchRichTextInBlock } from "../../../models/patchRichTextInPageConfig";
import { getBlockChildren, isBlockSlot } from "../../isSlot";
import { deepCloneBlock } from "../cloneUtils";
import { findBlockById } from "../treeUtils";

import { insertAfterBlockLocation, updateParentSlotsInConfig } from "./parentSlots";

export function pasteFrames(
  config: PageConfig,
  block: QubixNode,
  insertAfterId?: string,
): PageConfig {
  const pastedBlock = patchRichTextInBlock(deepCloneBlock(block));

  if (insertAfterId) {
    const location = findBlockById(config.blocks, insertAfterId);

    if (location) {
      if (isBlockSlot(location.block)) {
        const children = getBlockChildren(location.block);
        return updateParentSlotsInConfig(config, location.block.id, [...children, pastedBlock]);
      }

      return insertAfterBlockLocation(config, location, pastedBlock);
    }
  }

  // Append to root if insertAfterId not found or not provided
  return {
    ...config,
    blocks: [...config.blocks, pastedBlock],
  };
}
