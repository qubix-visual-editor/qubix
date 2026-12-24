import { isEditorElement, isInputElement } from "../../utils/domUtils";
import { consumeKeyboardEvent } from "../utils/keyboardEventUtils";

type NavigationHandlersConfig = {
  selectNext: () => void;
  selectPrevious: () => void;
  selectParent: () => void;
  selectFirstChild: () => void;
};

export function createNavigationHandlers(config: NavigationHandlersConfig) {
  return {
    handle: (event: KeyboardEvent, ctrlOrCmd: boolean, shift: boolean): boolean => {
      // Arrow Up - Select the previous block
      if (event.key === "ArrowUp" && !ctrlOrCmd && !shift) {
        consumeKeyboardEvent(event);
        config.selectPrevious();
        return true;
      }

      // Arrow Down - Select the next block
      if (event.key === "ArrowDown" && !ctrlOrCmd && !shift) {
        consumeKeyboardEvent(event);
        config.selectNext();
        return true;
      }

      // Ctrl+Arrow Up / Cmd+Arrow Up - Select the parent block
      if (event.key === "ArrowUp" && ctrlOrCmd && !shift) {
        consumeKeyboardEvent(event);
        config.selectParent();
        return true;
      }

      // Ctrl+Arrow Down / Cmd+Arrow Down - Select the first child block
      if (event.key === "ArrowDown" && ctrlOrCmd && !shift) {
        consumeKeyboardEvent(event);
        config.selectFirstChild();
        return true;
      }

      // Enter - Select the first child block (editor area only)
      if (
        event.key === "Enter" &&
        !ctrlOrCmd &&
        !shift &&
        !isInputElement(document.activeElement) &&
        isEditorElement(document.activeElement)
      ) {
        consumeKeyboardEvent(event);
        config.selectFirstChild();
        return true;
      }

      return false;
    },
  };
}
