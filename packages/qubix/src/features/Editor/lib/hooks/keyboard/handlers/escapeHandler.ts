import { consumeKeyboardEvent } from "../utils/keyboardEventUtils";

type EscapeHandlerConfig = {
  previewEnabled: boolean;
  selectFrame: (id: string) => void;
  /**
   * When rich-text editing is active, blur TipTap (commits + exits) before
   * clearing selection. Return true if an active editor was blurred.
   */
  blurActiveRichText?: () => boolean;
};

export function createEscapeHandler(config: EscapeHandlerConfig) {
  return {
    handle: (event: KeyboardEvent): boolean => {
      // Escape - clear selection or exit preview
      if (event.key === "Escape") {
        if (config.previewEnabled) {
          // Exiting preview is handled in useEditorHeaderShortcuts
          return false;
        }
        consumeKeyboardEvent(event);
        config.blurActiveRichText?.();
        config.selectFrame("");
        return true;
      }

      return false;
    },
  };
}
