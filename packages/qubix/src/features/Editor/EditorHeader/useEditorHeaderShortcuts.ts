import { useEffect } from "react";

import { consumeKeyboardEvent } from "../lib/hooks/keyboard/utils/keyboardEventUtils";
import { isInputElement } from "../lib/hooks/utils/domUtils";

type UseEditorHeaderShortcutsOptions = {
  previewEnabled: boolean;
  changePreview: (enabled: boolean) => void;
};

export function useEditorHeaderShortcuts({
  previewEnabled,
  changePreview,
}: UseEditorHeaderShortcutsOptions) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isInputElement(document.activeElement)) {
        return;
      }

      if (previewEnabled && event.key === "Escape") {
        consumeKeyboardEvent(event);
        changePreview(false);
        return;
      }

      if (
        event.key.toLowerCase() === "p" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !event.shiftKey
      ) {
        consumeKeyboardEvent(event);
        changePreview(!previewEnabled);
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [changePreview, previewEnabled]);
}
