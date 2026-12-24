import { type PageConfig } from "@/validation";

import { createFrameByComponentType } from "../../createFrameByComponentType";
import { findBlockById } from "../treeUtils";

import { insertIntoParentSlots } from "./parentSlots";

export function addFrame(
  config: PageConfig,
  componentType: string,
  position?: {
    parentBlockId?: string;
    childIndex?: number;
    rootLevelIndex?: number;
  },
): PageConfig {
  const frame = createFrameByComponentType(componentType);

  if (!position) {
    return {
      ...config,
      blocks: [...config.blocks, frame],
    };
  }

  // If rootLevelIndex is specified, insert at root level
  if (position.rootLevelIndex !== undefined) {
    const newBlocks = [...config.blocks];

    newBlocks.splice(position.rootLevelIndex, 0, frame);

    return {
      ...config,
      blocks: newBlocks,
    };
  }

  const { parentBlockId, childIndex } = position;

  if (!parentBlockId) {
    // No parent specified, append to root
    return {
      ...config,
      blocks: [...config.blocks, frame],
    };
  }

  const location = findBlockById(config.blocks, parentBlockId);

  if (!location) {
    // Parent not found, append to root
    return {
      ...config,
      blocks: [...config.blocks, frame],
    };
  }

  const inserted = insertIntoParentSlots(config, parentBlockId, frame, childIndex);

  if (inserted) {
    return inserted;
  }

  return {
    ...config,
    blocks: [...config.blocks, frame],
  };
}
