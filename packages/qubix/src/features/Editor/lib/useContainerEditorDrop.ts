import { useUnit } from "effector-react";
import { useCallback } from "react";

import { frameAdded, frameMoved } from "../models";

import { findBlockById } from "./pageConfigReducers";
import { moveFramesIntoGroup } from "./selectionUtils";
import { useEditorDrop } from "./useEditorDrop";
import { usePageBlockTreeGetter } from "./usePageBlockTreeGetter";

export function useContainerEditorDrop(blockId: string, enabled: boolean) {
  const addFrame = useUnit(frameAdded);
  const moveFrame = useUnit(frameMoved);
  const { getNodes } = usePageBlockTreeGetter();

  const onComponentDrop = useCallback(
    (componentType: string) => {
      if (!enabled) {
        return;
      }

      const childCount = findBlockById(getNodes(), blockId)?.block.children?.length ?? 0;

      addFrame({
        componentType,
        position: {
          parentBlockId: blockId,
          childIndex: childCount,
        },
      });
    },
    [addFrame, blockId, enabled, getNodes],
  );

  const onLayerDrop = useCallback(
    (ids: string[]) => {
      if (!enabled) {
        return;
      }

      moveFramesIntoGroup(moveFrame, ids, getNodes(), blockId);
    },
    [blockId, enabled, getNodes, moveFrame],
  );

  return useEditorDrop({
    onComponentDrop,
    onLayerDrop,
    collectOptions: {
      shallow: true,
      checkCurrentLayer: true,
      currentBlockId: blockId,
    },
  });
}
