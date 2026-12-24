import { useUnit } from "effector-react";
import { useCallback } from "react";

import { type QubixNode } from "@/validation";

import { frameChanged, type FramePatch } from "../models";

export function useFramePatch(block: QubixNode, targetBlockIds: string[] = [block.id]) {
  const changeFrame = useUnit(frameChanged);

  return useCallback(
    (patch: FramePatch) => {
      targetBlockIds.forEach((id) => {
        changeFrame({
          id,
          type: block.type,
          ...patch,
        });
      });
    },
    [block.type, changeFrame, targetBlockIds],
  );
}
