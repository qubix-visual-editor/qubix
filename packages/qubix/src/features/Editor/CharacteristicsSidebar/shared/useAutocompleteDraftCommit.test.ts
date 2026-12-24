import { describe, expect, it } from "vitest";

import { findMatchingPreset, resolvePresetLabel, resolvePresetValue } from "./presetUtils";

const TEST_PRESETS = ["1px", "1px 0 0 0", "2px"] as const;
const TEST_PRESET_LABELS: Record<(typeof TEST_PRESETS)[number], string> = {
  "1px": "All sides",
  "1px 0 0 0": "Top",
  "2px": "2px",
};

describe("resolvePresetLabel", () => {
  it("returns label for matching preset", () => {
    expect(resolvePresetLabel("1px 0 0 0", TEST_PRESETS, TEST_PRESET_LABELS)).toBe("Top");
  });

  it("returns raw value when preset has no label", () => {
    expect(resolvePresetLabel("2px", TEST_PRESETS, TEST_PRESET_LABELS)).toBe("2px");
  });

  it("matches presets case-insensitively", () => {
    expect(findMatchingPreset("1PX", TEST_PRESETS)).toBe("1px");
    expect(resolvePresetLabel("1PX", TEST_PRESETS, TEST_PRESET_LABELS)).toBe("All sides");
  });
});

describe("resolvePresetValue", () => {
  it("returns preset value for matching label", () => {
    expect(resolvePresetValue("Top", TEST_PRESETS, TEST_PRESET_LABELS)).toBe("1px 0 0 0");
  });

  it("returns preset value for matching preset", () => {
    expect(resolvePresetValue("1px", TEST_PRESETS, TEST_PRESET_LABELS)).toBe("1px");
  });

  it("returns raw value for custom input", () => {
    expect(resolvePresetValue("2px", TEST_PRESETS, TEST_PRESET_LABELS)).toBe("2px");
  });
});
