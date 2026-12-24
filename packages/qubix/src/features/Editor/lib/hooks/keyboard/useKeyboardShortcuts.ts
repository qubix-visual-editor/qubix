import { useUnit } from "effector-react";
import { useEffect } from "react";
import React from "react";

import { getCtrlOrCmd } from "@/lib/keyModifiers";

import {
  $activeSelectedFrameId,
  $pageBlockTree,
  $selectedFrameIds,
  frameCopied,
  frameDuplicated,
  frameMovedDown,
  frameMovedUp,
  frameSelected,
  frameUngrouped,
  framesGrouped,
  selectNextBlock,
  selectParentBlock,
  selectPreviousBlock,
  selectFirstChildBlock,
} from "../../../models";
import { $canRedo, $canUndo, undo, redo } from "../../../models/framesHistory";
import { $previewEnabled } from "../../../models/mode";

import {
  createActionHandlers,
  createEscapeHandler,
  createHistoryHandlers,
  createNavigationHandlers,
} from "./handlers";
import { refocusEditorArea } from "./utils/keyboardEventUtils";
import { shouldHandleKey } from "./utils/shouldHandleKey";

type UseKeyboardShortcutsProps = {
  /**
   * Ref to the editor area element
   */
  areaRef?: React.RefObject<HTMLElement | null>;
  /**
   * Disable keyboard shortcut handling
   */
  disabled?: boolean;
  /**
   * Blur active rich-text TipTap on Escape (before clearing selection).
   * Return true when an editor was active.
   */
  blurActiveRichText?: () => boolean;
};

export function useKeyboardShortcuts({
  areaRef,
  disabled = false,
  blurActiveRichText,
}: UseKeyboardShortcutsProps = {}) {
  const previewEnabled = useUnit($previewEnabled);
  const activeSelectedFrameId = useUnit($activeSelectedFrameId);
  const selectedFrameIds = useUnit($selectedFrameIds);
  const pageBlocks = useUnit($pageBlockTree);
  const copyFrame = useUnit(frameCopied);
  const duplicateFrame = useUnit(frameDuplicated);
  const moveFrameUp = useUnit(frameMovedUp);
  const moveFrameDown = useUnit(frameMovedDown);
  const selectFrame = useUnit(frameSelected);
  const ungroupFrame = useUnit(frameUngrouped);
  const groupFrames = useUnit(framesGrouped);
  const selectNext = useUnit(selectNextBlock);
  const selectPrevious = useUnit(selectPreviousBlock);
  const selectParent = useUnit(selectParentBlock);
  const selectFirstChild = useUnit(selectFirstChildBlock);
  const onUndo = useUnit(undo);
  const onrRedo = useUnit(redo);
  const canUndo = useUnit($canUndo);
  const canRedo = useUnit($canRedo);

  useEffect(() => {
    if (disabled) return;

    // Create handlers
    const escapeHandler = createEscapeHandler({
      previewEnabled,
      selectFrame,
      blurActiveRichText,
    });

    const navigationHandlers = createNavigationHandlers({
      selectNext,
      selectPrevious,
      selectParent,
      selectFirstChild,
    });

    const actionHandlers = createActionHandlers({
      selectedFrameId: activeSelectedFrameId,
      selectedFrameIds,
      pageBlocks,
      copyFrame,
      duplicateFrame,
      moveFrameUp,
      moveFrameDown,
      groupFrames,
      ungroupFrame,
    });

    const historyHandlers = createHistoryHandlers({
      undo: onUndo,
      redo: onrRedo,
      canUndo: () => canUndo,
      canRedo: () => canRedo,
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      // Check whether the key should be handled
      if (
        !shouldHandleKey({
          event,
          areaRef,
          previewEnabled,
        })
      ) {
        return;
      }

      const ctrlOrCmd = getCtrlOrCmd(event);
      const shift = event.shiftKey;

      let handled = false;

      if (escapeHandler.handle(event)) handled = true;
      else if (navigationHandlers.handle(event, ctrlOrCmd, shift)) handled = true;
      else if (actionHandlers.handle(event, ctrlOrCmd, shift)) handled = true;
      else if (historyHandlers.handle(event, ctrlOrCmd, shift)) handled = true;

      if (handled) {
        refocusEditorArea(areaRef?.current);
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [
    disabled,
    previewEnabled,
    activeSelectedFrameId,
    selectedFrameIds,
    pageBlocks,
    copyFrame,
    duplicateFrame,
    moveFrameUp,
    moveFrameDown,
    selectFrame,
    groupFrames,
    ungroupFrame,
    selectNext,
    selectPrevious,
    selectParent,
    selectFirstChild,
    canUndo,
    canRedo,
    areaRef,
    onUndo,
    onrRedo,
    blurActiveRichText,
  ]);
}
