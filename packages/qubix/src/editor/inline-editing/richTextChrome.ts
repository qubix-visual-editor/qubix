import type { MouseEvent } from "react";

export const RICH_TEXT_CHROME_SELECTOR =
  "[data-rich-text-format-toolbar], [data-rich-text-link-overlay], [role='listbox'], [role='option']";

const ALLOW_NATIVE_FOCUS_SELECTOR =
  "input, textarea, [role='listbox'], [role='option'], [data-rich-text-link-overlay]";

export function isRichTextChromeTarget(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest(RICH_TEXT_CHROME_SELECTOR));
}

export function preventRichTextToolbarBlur(event: MouseEvent) {
  const target = event.target;

  if (target instanceof HTMLElement && target.closest(ALLOW_NATIVE_FOCUS_SELECTOR)) {
    return;
  }

  event.preventDefault();
}
