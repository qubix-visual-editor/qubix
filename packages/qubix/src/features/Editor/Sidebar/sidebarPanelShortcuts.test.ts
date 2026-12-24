import { describe, expect, it } from "vitest";

import { getSidebarPanelByShortcut, matchesSidebarPanelShortcut } from "./sidebarPanelShortcuts";

function createKeyboardEvent({
  code,
  key,
  shiftKey = false,
  altKey = false,
  metaKey = false,
  ctrlKey = false,
}: {
  code: string;
  key: string;
  shiftKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
  ctrlKey?: boolean;
}): KeyboardEvent {
  return {
    code,
    key,
    shiftKey,
    altKey,
    metaKey,
    ctrlKey: ctrlKey || metaKey,
    getModifierState: () => false,
  } as unknown as KeyboardEvent;
}

function cmdDigitEvent(code: string, key: string): KeyboardEvent {
  return createKeyboardEvent({ code, key, metaKey: true, ctrlKey: true });
}

describe("sidebarPanelShortcuts", () => {
  it("matches cmd digit shortcuts by physical key code", () => {
    expect(getSidebarPanelByShortcut(cmdDigitEvent("Digit1", "1"))).toBe("layers");

    expect(getSidebarPanelByShortcut(cmdDigitEvent("Digit2", "2"))).toBe("config");

    expect(getSidebarPanelByShortcut(cmdDigitEvent("Digit3", "3"))).toBeNull();
  });

  it("matches numpad digit shortcuts", () => {
    expect(getSidebarPanelByShortcut(cmdDigitEvent("Numpad1", "1"))).toBe("layers");
    expect(getSidebarPanelByShortcut(cmdDigitEvent("Numpad2", "2"))).toBe("config");
  });

  it("does not match cmd digit shortcuts with alt or shift", () => {
    expect(
      getSidebarPanelByShortcut(
        createKeyboardEvent({
          code: "Digit1",
          key: "1",
          metaKey: true,
          altKey: true,
        }),
      ),
    ).toBeNull();

    expect(
      getSidebarPanelByShortcut(
        createKeyboardEvent({
          code: "Digit1",
          key: "1",
          metaKey: true,
          shiftKey: true,
        }),
      ),
    ).toBeNull();
  });

  it("does not treat slash as a panel shortcut", () => {
    const event = createKeyboardEvent({
      code: "Slash",
      key: "/",
      metaKey: true,
      ctrlKey: true,
    });

    expect(getSidebarPanelByShortcut(event)).toBeNull();
    expect(
      matchesSidebarPanelShortcut(event, {
        label: "2",
      }),
    ).toBe(false);
  });
});
