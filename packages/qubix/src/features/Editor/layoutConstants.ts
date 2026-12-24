export const EDITOR_SIDEBAR_PANEL_WIDTH = 335;
export const EDITOR_INSPECTOR_WIDTH = EDITOR_SIDEBAR_PANEL_WIDTH - 35;
export const EDITOR_SIDEBAR_WIDE_PANEL_WIDTH = EDITOR_SIDEBAR_PANEL_WIDTH * 2;
export const EDITOR_SIDEBAR_PANEL_GAP = 6;
export const EDITOR_SIDEBAR_PANEL_VIEWPORT_BOTTOM_GAP = 20;
export const EDITOR_SIDEBAR_PANEL_CONTENT_BOTTOM_GAP = 20;
export const EDITOR_SIDEBAR_PANEL_VIEWPORT_TOP_GAP = 16;
export const EDITOR_SIDEBAR_PANEL_WRAPPER_INSET = 6;

/** Distance from viewport left edge to floating left chrome (matches `anchorTopLeft` inset). */
export const EDITOR_CHROME_VIEWPORT_LEFT_INSET = 28;

/** Distance from viewport right edge to floating right chrome (matches `anchorTopRightFull` inset). */
export const EDITOR_CHROME_VIEWPORT_RIGHT_INSET = 16;

export const EDITOR_SIDEBAR_PANEL_MAX_HEIGHT = `calc(100vh - ${EDITOR_SIDEBAR_PANEL_VIEWPORT_TOP_GAP + EDITOR_SIDEBAR_PANEL_WRAPPER_INSET + EDITOR_SIDEBAR_PANEL_VIEWPORT_BOTTOM_GAP}px)`;

export type LeftSidebarPanelKey = "layers" | "config";

export function getSidebarPanelWidth(panel: LeftSidebarPanelKey): number {
  return panel === "config" ? EDITOR_SIDEBAR_WIDE_PANEL_WIDTH : EDITOR_SIDEBAR_PANEL_WIDTH;
}

/** Occupied width of the left editor chrome (always the side panel while editing). */
export function getEditorLeftChromeWidth(
  activeLeftPanel: LeftSidebarPanelKey = "layers",
  chromeVisible = true,
): number {
  if (!chromeVisible) {
    return 0;
  }

  return EDITOR_CHROME_VIEWPORT_LEFT_INSET + getSidebarPanelWidth(activeLeftPanel);
}

/** Occupied width of the right inspector (panel + viewport inset). */
export function getEditorRightChromeWidth(): number {
  return EDITOR_INSPECTOR_WIDTH + EDITOR_CHROME_VIEWPORT_RIGHT_INSET;
}
