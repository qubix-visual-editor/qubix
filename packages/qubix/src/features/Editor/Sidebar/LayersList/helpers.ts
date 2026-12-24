import { getValueForMode } from "@/integration";

import { getBlockChildren, isBlockSlot } from "../../lib/isSlot";

import type { QubixNode } from "@/validation";

export function countChildren(block: QubixNode): number {
  if (!isBlockSlot(block)) return 0;

  return getBlockChildren(block).reduce((count, child) => {
    if (!isBlockSlot(child)) {
      return count + 1;
    }

    return count + 1 + countChildren(child);
  }, 0);
}

export function getBlockHidden(block: QubixNode, qubixMode: "desktop" | "mobile"): boolean {
  const tuple = block.layout?.hidden as [boolean, boolean?] | undefined;
  if (!tuple) return false;
  return !!getValueForMode(tuple, qubixMode);
}
