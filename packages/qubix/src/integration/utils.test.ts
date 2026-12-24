import { describe, expect, it } from "vitest";

import { resolveImagePropForMode } from "./utils";

describe("resolveImagePropForMode", () => {
  it("resolves plain string url", () => {
    expect(resolveImagePropForMode("https://example.com/a.png", "desktop")).toEqual({
      imageUrl: "https://example.com/a.png",
      aspectStr: undefined,
    });
  });

  it("resolves image aspect value object", () => {
    expect(
      resolveImagePropForMode({ url: "https://example.com/a.png", aspect: "896x504" }, "desktop"),
    ).toEqual({
      imageUrl: "https://example.com/a.png",
      aspectStr: "896x504",
    });
  });

  it("resolves responsive tuple of image aspect values for desktop", () => {
    expect(
      resolveImagePropForMode([{ url: "https://desktop.png", aspect: "1920x1080" }], "desktop"),
    ).toEqual({
      imageUrl: "https://desktop.png",
      aspectStr: "1920x1080",
    });
  });

  it("resolves responsive tuple of image aspect values for mobile", () => {
    expect(
      resolveImagePropForMode(
        [
          { url: "https://desktop.png", aspect: "1920x1080" },
          { url: "https://mobile.png", aspect: "375x211" },
        ],
        "mobile",
      ),
    ).toEqual({
      imageUrl: "https://mobile.png",
      aspectStr: "375x211",
    });
  });

  it("resolves responsive tuple of plain strings", () => {
    expect(
      resolveImagePropForMode(["https://desktop.png", "https://mobile.png"], "mobile"),
    ).toEqual({
      imageUrl: "https://mobile.png",
      aspectStr: undefined,
    });
  });
});
