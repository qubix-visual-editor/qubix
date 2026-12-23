import { t } from "@qubix-editor/locale";

export function isMacPlatform() {
  return typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
}

export function modifierLabel() {
  return isMacPlatform() ? "⌘" : t("shortcuts.key.ctrl");
}

export function shortcutTitle(label: string, keys: string) {
  return `${label} (${keys})`;
}

export function isMod(event: KeyboardEvent) {
  return event.metaKey || event.ctrlKey;
}

export function isPlainMod(event: KeyboardEvent) {
  return isMod(event) && !event.altKey && !event.shiftKey;
}

export function letterKey(event: KeyboardEvent) {
  return event.key.length === 1 ? event.key.toLowerCase() : event.key;
}

export function matchesBracket(event: KeyboardEvent, side: "left" | "right") {
  if (side === "left") {
    return event.key === "[" || event.code === "BracketLeft";
  }

  return event.key === "]" || event.code === "BracketRight";
}

export function isTypingTarget(target: EventTarget | null) {
  const element = target instanceof Element ? target : document.activeElement;

  return isTypingElement(element) || isTypingElement(document.activeElement);
}

function isTypingElement(element: Element | null) {
  if (!(element instanceof HTMLElement)) {
    return false;
  }

  if (element.isContentEditable) {
    return true;
  }

  const tag = element.tagName;

  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
    return true;
  }

  return Boolean(element.closest("[data-inline-input]"));
}

export function isEditorOverlayOpen(scope: string) {
  return [
    ...document.querySelectorAll<HTMLElement>(
      `[data-qubix-embedded-ui="${CSS.escape(
        scope,
      )}"] :is([role='listbox'], [role='menu'], [data-rich-text-link-overlay], [data-slot='popover']),[data-qubix-popover="${CSS.escape(
        scope,
      )}"]`,
    ),
  ].some((element) => element.getClientRects().length > 0);
}

export function matchesHelpToggle(event: KeyboardEvent) {
  if (event.altKey) {
    return false;
  }

  if (!isMod(event) && event.key === "?") {
    return true;
  }

  return isMod(event) && !event.shiftKey && (event.code === "Slash" || event.key === "/");
}

export function tabForDigit(event: KeyboardEvent) {
  if (!isPlainMod(event)) {
    return undefined;
  }

  if (event.code === "Digit1" || event.code === "Numpad1" || event.key === "1") {
    return "layers" as const;
  }

  if (event.code === "Digit2" || event.code === "Numpad2" || event.key === "2") {
    return "components" as const;
  }

  if (event.code === "Digit3" || event.code === "Numpad3" || event.key === "3") {
    return "modals" as const;
  }

  return undefined;
}
