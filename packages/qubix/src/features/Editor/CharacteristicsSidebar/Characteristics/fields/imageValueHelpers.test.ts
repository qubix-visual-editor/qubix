import { describe, expect, it } from "vitest";

import {
  buildImageValueWithAspects,
  getImageUrlTuple,
  isSameImageAspectState,
  resolveImageUrl,
} from "./imageValueHelpers";

describe("getImageUrlTuple", () => {
  it("returns empty array for empty string", () => {
    expect(getImageUrlTuple("")).toEqual([]);
  });

  it("wraps non-empty string in array", () => {
    expect(getImageUrlTuple("https://example.com/a.png")).toEqual(["https://example.com/a.png"]);
  });

  it("extracts url from image aspect value object", () => {
    expect(getImageUrlTuple({ url: "https://example.com/a.png", aspect: "896x504" })).toEqual([
      "https://example.com/a.png",
    ]);
  });

  it("extracts urls from image aspect value tuple", () => {
    expect(
      getImageUrlTuple([
        { url: "https://a.png", aspect: "896x504" },
        { url: "https://b.png", aspect: "375x211" },
      ]),
    ).toEqual(["https://a.png", "https://b.png"]);
  });

  it("filters non-string and empty entries from legacy string array", () => {
    expect(getImageUrlTuple(["https://a.png", "", 42, null, "https://b.png"])).toEqual([
      "https://a.png",
      "https://b.png",
    ]);
  });
});

describe("resolveImageUrl", () => {
  it("returns string values as-is", () => {
    expect(resolveImageUrl("https://example.com/a.png")).toBe("https://example.com/a.png");
  });

  it("returns url from image aspect value object", () => {
    expect(resolveImageUrl({ url: "https://example.com/a.png", aspect: "896x504" })).toBe(
      "https://example.com/a.png",
    );
  });
});

describe("buildImageValueWithAspects", () => {
  it("returns undefined when all aspects are null", () => {
    expect(buildImageValueWithAspects(["https://a.png"], [null], undefined)).toBeUndefined();
    expect(
      buildImageValueWithAspects(["https://a.png", "https://b.png"], [null, null], undefined),
    ).toBeUndefined();
  });

  it("builds single image value for one url", () => {
    expect(buildImageValueWithAspects(["https://a.png"], ["896x504"], undefined)).toEqual({
      url: "https://a.png",
      aspect: "896x504",
    });
  });

  it("builds two-value tuple for two urls", () => {
    expect(
      buildImageValueWithAspects(
        ["https://a.png", "https://b.png"],
        ["896x504", "375x211"],
        undefined,
      ),
    ).toEqual([
      { url: "https://a.png", aspect: "896x504" },
      { url: "https://b.png", aspect: "375x211" },
    ]);
  });

  it("merges partial load with current image value tuple", () => {
    expect(
      buildImageValueWithAspects(
        ["https://a.png", "https://b.png"],
        ["896x504", null],
        [
          { url: "https://a.png", aspect: "old" },
          { url: "https://b.png", aspect: "375x211" },
        ],
      ),
    ).toEqual([
      { url: "https://a.png", aspect: "896x504" },
      { url: "https://b.png", aspect: "375x211" },
    ]);
  });
});

describe("isSameImageAspectState", () => {
  it("returns true for matching aspect snapshots", () => {
    expect(
      isSameImageAspectState(
        { url: "https://a.png", aspect: "896x504" },
        {
          url: "https://a.png",
          aspect: "896x504",
        },
      ),
    ).toBe(true);
    expect(
      isSameImageAspectState(
        [
          { url: "https://a.png", aspect: "896x504" },
          { url: "https://b.png", aspect: "375x211" },
        ],
        [
          { url: "https://a.png", aspect: "896x504" },
          { url: "https://b.png", aspect: "375x211" },
        ],
      ),
    ).toBe(true);
  });

  it("returns false for different aspect snapshots", () => {
    expect(
      isSameImageAspectState(
        { url: "https://a.png", aspect: "896x504" },
        {
          url: "https://a.png",
          aspect: "375x211",
        },
      ),
    ).toBe(false);
    expect(isSameImageAspectState(undefined, { url: "https://a.png", aspect: "896x504" })).toBe(
      false,
    );
  });
});
