import { getCtrlOrCmd, isMacPlatform } from "@/lib/keyModifiers";

import { type LeftSidebarPanelKey } from "../layoutConstants";

type SidebarPanelShortcut = {
  label: string;
};

export const SIDEBAR_PANEL_SHORTCUTS: Record<LeftSidebarPanelKey, SidebarPanelShortcut> = {
  layers: { label: "1" },
  config: { label: "2" },
};

function isCmdShortcutModifier(event: KeyboardEvent): boolean {
  return getCtrlOrCmd(event) && !event.altKey && !event.shiftKey;
}

function getDigitLabelFromEvent(event: KeyboardEvent): string | null {
  if (event.code.startsWith("Digit")) {
    return event.code.slice("Digit".length);
  }

  if (event.code.startsWith("Numpad")) {
    const digit = event.code.slice("Numpad".length);
    return /^[1-2]$/.test(digit) ? digit : null;
  }

  if (/^[1-2]$/.test(event.key)) {
    return event.key;
  }

  return null;
}

export function matchesSidebarPanelShortcut(
  event: KeyboardEvent,
  shortcut: SidebarPanelShortcut,
): boolean {
  if (!isCmdShortcutModifier(event)) {
    return false;
  }

  return getDigitLabelFromEvent(event) === shortcut.label;
}

export function getSidebarPanelByShortcut(event: KeyboardEvent): LeftSidebarPanelKey | null {
  for (const [panel, shortcut] of Object.entries(SIDEBAR_PANEL_SHORTCUTS) as [
    LeftSidebarPanelKey,
    SidebarPanelShortcut,
  ][]) {
    if (matchesSidebarPanelShortcut(event, shortcut)) {
      return panel;
    }
  }

  return null;
}

export function formatSidebarShortcut(panel: LeftSidebarPanelKey): string {
  const { label } = SIDEBAR_PANEL_SHORTCUTS[panel];
  const mod = isMacPlatform() ? "⌘" : "Ctrl";
  return `${mod}${label}`;
}
