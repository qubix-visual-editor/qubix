import { getValueForMode } from "@/integration";
import { type DeviceTuple, type PageConfig } from "@/validation";

import { updateProp } from "../../../lib/updateProp";
import { type Mode } from "../../../models/mode";
import { updateBlockInTree } from "../treeUtils";

export function toggleFrameVisibility(config: PageConfig, blockId: string, mode: Mode): PageConfig {
  return {
    ...config,
    blocks: updateBlockInTree(config.blocks, blockId, (block) => {
      const hiddenTuple = block.layout?.hidden as DeviceTuple<boolean> | undefined;

      const currentHidden = getValueForMode(hiddenTuple ?? [false], mode);
      const nextHidden = updateProp(hiddenTuple, mode, !currentHidden);

      return {
        ...block,
        layout: { ...block.layout, hidden: [...nextHidden] },
      };
    }),
  };
}
