import React from "react";

import { isEditorAreaActive, isInputElement } from "../../utils/domUtils";

type ShouldHandleKeyOptions = {
  event: KeyboardEvent;
  areaRef?: React.RefObject<HTMLElement | null>;
  previewEnabled?: boolean;
};

/**
 * Determines whether a key press should be handled
 */
export function shouldHandleKey({
  event,
  areaRef,
  previewEnabled,
}: ShouldHandleKeyOptions): boolean {
  const activeElement = document.activeElement;

  // Check that we are not typing text (except Escape)
  if (isInputElement(activeElement)) {
    // Escape always works
    if (event.key === "Escape") {
      return true;
    }
    return false;
  }

  // Check that we are in the editor area (if areaRef is provided)
  if (areaRef?.current && !isEditorAreaActive(areaRef, activeElement)) {
    return false;
  }

  // Escape is always handled
  if (event.key === "Escape") {
    return true;
  }

  // Most keyboard shortcuts are disabled in preview mode
  if (previewEnabled) {
    return false;
  }

  return true;
}
