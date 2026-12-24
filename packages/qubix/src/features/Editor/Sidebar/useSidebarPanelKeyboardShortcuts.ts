import { useUnit } from "effector-react";
import { useEffect } from "react";

import { useEditorChrome } from "../EditorChromeContext";
import { consumeKeyboardEvent } from "../lib/hooks/keyboard/utils/keyboardEventUtils";
import { isInputElement } from "../lib/hooks/utils/domUtils";
import { $previewEnabled } from "../models";

import { getSidebarPanelByShortcut } from "./sidebarPanelShortcuts";
import { matchesShortcutsHelpToggle } from "./shortcutsHelpHotkeys";

export function useSidebarPanelKeyboardShortcuts() {
  const previewEnabled = useUnit($previewEnabled);
  const { togglePanel, toggleShortcutsHelp } = useEditorChrome();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isInputElement(document.activeElement) || previewEnabled) {
        return;
      }

      if (matchesShortcutsHelpToggle(event)) {
        consumeKeyboardEvent(event);
        toggleShortcutsHelp();
        return;
      }

      const panel = getSidebarPanelByShortcut(event);

      if (!panel) {
        return;
      }

      consumeKeyboardEvent(event);
      togglePanel(panel);
    };

    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [previewEnabled, togglePanel, toggleShortcutsHelp]);
}
