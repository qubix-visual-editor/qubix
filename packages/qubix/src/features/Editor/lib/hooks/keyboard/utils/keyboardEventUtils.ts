export function consumeKeyboardEvent(event: KeyboardEvent): void {
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
}

export function refocusEditorArea(area?: HTMLElement | null): void {
  if (!area) {
    return;
  }

  if (document.activeElement !== area) {
    area.focus({ preventScroll: true });
  }
}
