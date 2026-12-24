import { useEffect, useRef, type RefObject } from "react";

import { type QubixNode } from "@/validation";

import { consumeKeyboardEvent, refocusEditorArea } from "./hooks/keyboard/utils/keyboardEventUtils";
import { isInputElement } from "./hooks/utils/domUtils";
import { useEditorAreaFocus } from "./hooks/utils/useEditorAreaFocus";
import { filterTopLevelSelectedIds } from "./selectionUtils";

type UseBlockDeleteActionProps = {
  selectedFrameIds: string[];
  deleteFrame: (blockId: string) => void;
  pageBlocks: QubixNode[];
  isActive?: boolean;
  areaRef?: RefObject<HTMLElement | null>;
};

export function useBlockDeleteAction({
  selectedFrameIds,
  deleteFrame,
  pageBlocks,
  isActive,
  areaRef,
}: UseBlockDeleteActionProps) {
  const selectedFrameIdsRef = useRef(selectedFrameIds);
  const { checkIsActive } = useEditorAreaFocus({ isActive, areaRef });

  useEffect(() => {
    selectedFrameIdsRef.current = selectedFrameIds;
  }, [selectedFrameIds]);

  useEffect(() => {
    const handleDelete = (event: KeyboardEvent) => {
      if (event.key !== "Backspace" && event.key !== "Delete") {
        return;
      }

      if (!checkIsActive()) {
        return;
      }

      const activeElement = document.activeElement;
      if (isInputElement(activeElement)) {
        return;
      }

      const currentSelectedFrameIds = selectedFrameIdsRef.current;

      if (currentSelectedFrameIds.length === 0) {
        return;
      }

      consumeKeyboardEvent(event);
      refocusEditorArea(areaRef?.current);

      const idsToDelete = filterTopLevelSelectedIds(currentSelectedFrameIds, pageBlocks);

      idsToDelete.forEach((id) => {
        deleteFrame(id);
      });
    };

    document.addEventListener("keydown", handleDelete, true);

    return () => {
      document.removeEventListener("keydown", handleDelete, true);
    };
  }, [deleteFrame, checkIsActive, pageBlocks, areaRef]);
}
