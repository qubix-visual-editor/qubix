import { type QubixNode } from "@/validation";

import { getLayoutForMode } from "./utils";

import type { QubixDevice } from "./QubixDeviceProvider";

export function filterHiddenQubixNodes<T extends QubixNode>(blocks: T[], mode: QubixDevice): T[] {
  return blocks
    .filter((block) => !(getLayoutForMode(block.layout, mode).hidden ?? false))
    .map((block) => {
      if ("children" in block && block.children) {
        return {
          ...block,
          children: filterHiddenQubixNodes(block.children, mode),
        };
      }

      return block;
    });
}
