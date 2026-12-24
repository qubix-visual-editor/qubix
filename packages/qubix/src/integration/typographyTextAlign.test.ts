import { describe, expect, it } from "vitest";

import { resolveTypographyTextAlign } from "./typographyTextAlign";

describe("resolveTypographyTextAlign", () => {
  it("returns textAlign prop when set", () => {
    expect(resolveTypographyTextAlign({ textAlign: ["center"] }, { alignment: "left" })).toBe(
      "center",
    );
  });

  it("falls back to layout.alignment for legacy configs", () => {
    expect(resolveTypographyTextAlign({}, { alignment: "right" })).toBe("right");
  });

  it("defaults to left when neither prop nor layout is set", () => {
    expect(resolveTypographyTextAlign({}, undefined)).toBe("left");
  });

  it("uses mobile value from responsive textAlign tuple", () => {
    expect(
      resolveTypographyTextAlign({ textAlign: ["left", "justify"] }, undefined, "mobile"),
    ).toBe("justify");
  });
});
