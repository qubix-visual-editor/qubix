import { describe, expect, it } from "vitest";

import {
  EDITOR_INSPECTOR_WIDTH,
  EDITOR_SIDEBAR_PANEL_WIDTH,
  EDITOR_CHROME_VIEWPORT_LEFT_INSET,
  EDITOR_CHROME_VIEWPORT_RIGHT_INSET,
  getEditorLeftChromeWidth,
  getEditorRightChromeWidth,
  getSidebarPanelWidth,
} from "./layoutConstants";

describe("layoutConstants chrome widths", () => {
  it("defaults left chrome width to the layers plate", () => {
    expect(getEditorLeftChromeWidth()).toBe(
      EDITOR_CHROME_VIEWPORT_LEFT_INSET + EDITOR_SIDEBAR_PANEL_WIDTH,
    );
  });

  it("returns zero left chrome width when chrome is hidden", () => {
    expect(getEditorLeftChromeWidth("layers", false)).toBe(0);
  });

  it("includes panel width when a left panel is open", () => {
    expect(getEditorLeftChromeWidth("layers")).toBe(
      EDITOR_CHROME_VIEWPORT_LEFT_INSET + EDITOR_SIDEBAR_PANEL_WIDTH,
    );
    expect(getSidebarPanelWidth("config")).toBeGreaterThan(EDITOR_SIDEBAR_PANEL_WIDTH);
  });

  it("returns inspector occupied width", () => {
    expect(getEditorRightChromeWidth()).toBe(
      EDITOR_INSPECTOR_WIDTH + EDITOR_CHROME_VIEWPORT_RIGHT_INSET,
    );
  });
});
