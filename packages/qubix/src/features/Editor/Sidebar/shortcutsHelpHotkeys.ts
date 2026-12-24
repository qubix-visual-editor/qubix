import { getCtrlOrCmd, isMacPlatform } from "@/lib/keyModifiers";

const SLASH_KEYS = new Set(["/", "÷"]);

function isCmdShortcutModifier(event: KeyboardEvent): boolean {
  return getCtrlOrCmd(event) && !event.altKey && !event.shiftKey;
}

function isSlashKeyEvent(event: KeyboardEvent): boolean {
  return event.code === "Slash" || event.code === "NumpadDivide" || SLASH_KEYS.has(event.key);
}

export function matchesShortcutsHelpKey(event: KeyboardEvent): boolean {
  if (getCtrlOrCmd(event) || event.altKey) {
    return false;
  }

  return event.key === "?";
}

export function matchesShortcutsHelpToggle(event: KeyboardEvent): boolean {
  if (matchesShortcutsHelpKey(event)) {
    return true;
  }

  return isCmdShortcutModifier(event) && isSlashKeyEvent(event);
}

export function formatShortcutsHelpShortcut(): string {
  const mod = isMacPlatform() ? "⌘" : "Ctrl";
  return `${mod}/`;
}
