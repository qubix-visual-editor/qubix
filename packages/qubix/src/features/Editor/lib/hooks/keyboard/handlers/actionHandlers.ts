import { type QubixNode } from "@/validation";

import { sortSelectedIdsForLayerMove, type LayerMoveDirection } from "../../../selectionUtils";
import { consumeKeyboardEvent } from "../utils/keyboardEventUtils";

type ActionHandlersConfig = {
  selectedFrameId: string;
  selectedFrameIds: string[];
  pageBlocks: QubixNode[];
  copyFrame: (id: string) => void;
  duplicateFrame: (id: string) => void;
  moveFrameUp: (id: string) => void;
  moveFrameDown: (id: string) => void;
  groupFrames: (ids: string[]) => void;
  ungroupFrame: (id: string) => void;
};

function moveSelectedFrames(
  ids: string[],
  blocks: QubixNode[],
  direction: LayerMoveDirection,
  move: (id: string) => void,
): void {
  sortSelectedIdsForLayerMove(ids, blocks, direction).forEach((id) => {
    move(id);
  });
}

export function createActionHandlers(config: ActionHandlersConfig) {
  const layerMoveTargetIds =
    config.selectedFrameIds.length > 0
      ? config.selectedFrameIds
      : config.selectedFrameId
        ? [config.selectedFrameId]
        : [];

  return {
    handle: (event: KeyboardEvent, ctrlOrCmd: boolean, shift: boolean): boolean => {
      // Ctrl+D / Cmd+D - Duplicate block (without children)
      if (ctrlOrCmd && !shift && event.key.toLowerCase() === "d") {
        consumeKeyboardEvent(event);
        if (config.selectedFrameId) {
          config.duplicateFrame(config.selectedFrameId);
        }
        return true;
      }

      // Ctrl+Shift+D / Cmd+Shift+D - Duplicate with nested blocks
      if (ctrlOrCmd && shift && event.key.toLowerCase() === "d") {
        consumeKeyboardEvent(event);
        if (config.selectedFrameId) {
          config.copyFrame(config.selectedFrameId);
        }
        return true;
      }

      // Ctrl+]/Cmd+] - Move layer up
      if (ctrlOrCmd && !shift && (event.key === "]" || event.code === "BracketRight")) {
        consumeKeyboardEvent(event);
        if (layerMoveTargetIds.length > 0) {
          moveSelectedFrames(layerMoveTargetIds, config.pageBlocks, "up", config.moveFrameUp);
        }
        return true;
      }

      // Ctrl+[/Cmd+[ - Move layer down
      if (ctrlOrCmd && !shift && (event.key === "[" || event.code === "BracketLeft")) {
        consumeKeyboardEvent(event);
        if (layerMoveTargetIds.length > 0) {
          moveSelectedFrames(layerMoveTargetIds, config.pageBlocks, "down", config.moveFrameDown);
        }
        return true;
      }

      // Ctrl+G / Cmd+G - Group selected blocks
      if (ctrlOrCmd && !shift && event.key.toLowerCase() === "g") {
        consumeKeyboardEvent(event);
        if (layerMoveTargetIds.length >= 2) {
          config.groupFrames(layerMoveTargetIds);
        }
        return true;
      }

      // Ctrl+Shift+G / Cmd+Shift+G - Ungroup
      if (ctrlOrCmd && shift && event.key.toLowerCase() === "g") {
        consumeKeyboardEvent(event);
        if (config.selectedFrameId) {
          config.ungroupFrame(config.selectedFrameId);
        }
        return true;
      }

      return false;
    },
  };
}
