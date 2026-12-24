import { isBlockSlot } from "../isSlot";

import type { QubixNode } from "@/validation";

const generateNewId = () =>
  [Math.random().toString(36).substring(2, 10), Date.now().toString(36).substring(2, 10)].join("-");

export const deepCloneBlock = (block: QubixNode): QubixNode => {
  const newId = generateNewId();

  if (isBlockSlot(block)) {
    return {
      ...block,
      id: newId,
      children: (block.children || []).map(deepCloneBlock),
    };
  }

  return {
    ...block,
    id: newId,
  };
};
