import { describe, expect, it } from "vitest";

import { matchesShortcutsHelpKey, matchesShortcutsHelpToggle } from "./shortcutsHelpHotkeys";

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

describe("shortcutsHelpHotkeys", () => {
  it("matches cmd slash toggle for shortcuts help modal", () => {
    expect(
      matchesShortcutsHelpToggle(
        createKeyboardEvent({ code: "Slash", key: "/", metaKey: true, ctrlKey: true }),
      ),
    ).toBe(true);

    expect(
      matchesShortcutsHelpToggle(
        createKeyboardEvent({ code: "Slash", key: "÷", metaKey: true, ctrlKey: true }),
      ),
    ).toBe(true);
  });

  it("matches question mark toggle for shortcuts help modal", () => {
    expect(
      matchesShortcutsHelpToggle(createKeyboardEvent({ code: "Slash", key: "?", shiftKey: true })),
    ).toBe(true);

    expect(
      matchesShortcutsHelpKey(createKeyboardEvent({ code: "Slash", key: "?", shiftKey: true })),
    ).toBe(true);
  });

  it("does not match slash without cmd", () => {
    expect(matchesShortcutsHelpToggle(createKeyboardEvent({ code: "Slash", key: "/" }))).toBe(
      false,
    );
  });
});
