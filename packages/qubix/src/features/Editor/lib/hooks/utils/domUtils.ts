import React from "react";

/**
 * Checks whether focus is in an input element
 */
export function isInputElement(element: Element | null): boolean {
  if (!element) return false;

  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement ||
    (element instanceof HTMLElement && element.isContentEditable)
  );
}

/**
 * Determines whether an element is part of the editor UI
 */
export function isEditorElement(element: Element | null): boolean {
  if (!element) return false;

  return (
    element.closest("[data-preview-area]") !== null ||
    element.closest("[data-editor-editing]") !== null
  );
}

/**
 * Checks whether keyboard actions should be scoped to the editor area.
 * Considers direct focus, containment, and editor UI elements.
 */
export function isEditorAreaActive(
  areaRef: React.RefObject<HTMLElement | null>,
  activeElement: Element | null = document.activeElement,
): boolean {
  if (!areaRef.current || !activeElement) return false;

  return (
    activeElement === areaRef.current ||
    areaRef.current.contains(activeElement) ||
    isEditorElement(activeElement)
  );
}
