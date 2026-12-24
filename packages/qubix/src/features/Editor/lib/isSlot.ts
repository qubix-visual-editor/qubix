import type { QubixNode } from "@/validation";

type BlockSlot = QubixNode & { children: QubixNode[] };

export function isBlockSlot(block: QubixNode): block is BlockSlot {
  return "children" in block;
}

export function getBlockChildren(block: QubixNode): QubixNode[] {
  if (isBlockSlot(block)) {
    return block.children || [];
  }

  return [];
}
