import { consumeKeyboardEvent } from "../utils/keyboardEventUtils";

type HistoryHandlersConfig = {
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
};

export function createHistoryHandlers(config: HistoryHandlersConfig) {
  return {
    handle: (event: KeyboardEvent, ctrlOrCmd: boolean, shift: boolean): boolean => {
      // Ctrl+Z / Cmd+Z - Undo
      if (ctrlOrCmd && !shift && event.key.toLowerCase() === "z") {
        if (!config.canUndo()) {
          return false;
        }

        consumeKeyboardEvent(event);
        config.undo();
        return true;
      }

      // Ctrl+Shift+Z / Cmd+Shift+Z - Redo
      if (ctrlOrCmd && shift && event.key.toLowerCase() === "z") {
        if (!config.canRedo()) {
          return false;
        }

        consumeKeyboardEvent(event);
        config.redo();
        return true;
      }

      return false;
    },
  };
}
