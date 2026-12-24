import { type PageConfig } from "@/validation";

import { removeBlockFromTree } from "../treeUtils";

export function deleteFrame(config: PageConfig, blockId: string): PageConfig {
  // removeBlockFromTree already handles recursive deletion of children
  return {
    ...config,
    blocks: removeBlockFromTree(config.blocks, blockId),
  };
}
