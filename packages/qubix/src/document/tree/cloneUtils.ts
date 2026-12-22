import { generateId as generateNewId } from "../../shared/ids";
import { isBlockSlot } from "../isSlot";

import type { QubixNode } from "@/validation";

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
