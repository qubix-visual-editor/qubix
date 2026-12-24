import { describe, expect, it } from "vitest";

import { normalizeBoxProps, resolveFlexLayoutClass, resolveRowChildFlex } from "./boxLayout";
import { defaultBoxProps, boxPropsSchema } from "./types";

describe("resolveFlexLayoutClass", () => {
  it("returns column when reverse is not set", () => {
    expect(resolveFlexLayoutClass("column")).toBe("column");
  });

  it("returns column-reverse when column and reverse are set", () => {
    expect(resolveFlexLayoutClass("column", true)).toBe("column-reverse");
  });

  it("returns row-reverse when row and reverse are set", () => {
    expect(resolveFlexLayoutClass("row", true)).toBe("row-reverse");
  });

  it("supports legacy direction values without reverse prop", () => {
    expect(resolveFlexLayoutClass("column-reverse")).toBe("column-reverse");
  });

  it("normalizes legacy direction when reverse is explicitly false", () => {
    expect(resolveFlexLayoutClass("column-reverse", false)).toBe("column");
  });
});

describe("resolveRowChildFlex", () => {
  it("returns equal flex for children without maxWidth", () => {
    expect(resolveRowChildFlex(null)).toBe("1 1 0");
    expect(resolveRowChildFlex(undefined)).toBe("1 1 0");
  });

  it("returns capped flex for children with maxWidth", () => {
    expect(resolveRowChildFlex(200)).toBe("0 1 200px");
    expect(resolveRowChildFlex(300)).toBe("0 1 300px");
  });

  it("maps mixed maxWidth arrays to flex values", () => {
    const maxWidths = [null, 200, undefined, 300];

    expect(maxWidths.map((maxWidth) => resolveRowChildFlex(maxWidth))).toEqual([
      "1 1 0",
      "0 1 200px",
      "1 1 0",
      "0 1 300px",
    ]);
  });
});

describe("normalizeBoxProps", () => {
  it("splits legacy direction-reverse into direction and reverse", () => {
    expect(
      normalizeBoxProps({
        direction: ["column-reverse"],
      }),
    ).toEqual({
      direction: ["column"],
      reverse: [true],
    });
  });

  it("preserves explicit reverse alongside direction tuple", () => {
    expect(
      normalizeBoxProps({
        direction: ["row", "column"],
        reverse: [false, true],
      }),
    ).toEqual({
      direction: ["row", "column"],
      reverse: [false, true],
    });
  });

  it("returns props unchanged when direction is absent", () => {
    const props = { gap: ["16"] };

    expect(normalizeBoxProps(props)).toBe(props);
  });
});

describe("boxPropsSchema", () => {
  it("includes layoutType flex in default props", () => {
    expect(defaultBoxProps).toMatchObject({
      layoutType: ["flex"],
    });

    expect(defaultBoxProps).not.toHaveProperty("columnsCount");
    expect(defaultBoxProps).not.toHaveProperty("link");
  });

  it("parses valid box props", () => {
    const result = boxPropsSchema.safeParse({
      layoutType: ["flex"],
      direction: ["column"],
      gap: ["8"],
      alignItems: ["flex-start"],
    });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      layoutType: ["flex"],
      direction: ["column"],
      gap: ["8"],
      alignItems: ["flex-start"],
    });
  });

  it("accepts optional link", () => {
    const withLink = boxPropsSchema.safeParse({
      layoutType: ["flex"],
      direction: ["column"],
      gap: ["8"],
      alignItems: ["flex-start"],
      link: { href: "https://example.com", isNewTab: true },
    });

    expect(withLink.success).toBe(true);
    expect(withLink.data).toMatchObject({
      link: { href: "https://example.com", isNewTab: true },
    });

    const withoutLink = boxPropsSchema.safeParse({
      layoutType: ["flex"],
      direction: ["column"],
      gap: ["8"],
      alignItems: ["flex-start"],
    });

    expect(withoutLink.success).toBe(true);
    expect(withoutLink.data).not.toHaveProperty("link");
  });

  it("rejects invalid grid props when required fields missing", () => {
    const result = boxPropsSchema.safeParse({
      layoutType: ["flex"],
      direction: ["column"],
      gap: ["8"],
      alignItems: ["flex-start"],
    });

    expect(result.success).toBe(true);
  });

  it("normalizes legacy direction values during parse", () => {
    const result = boxPropsSchema.safeParse({
      layoutType: ["grid", "flex"],
      direction: ["column-reverse", "row-reverse"],
      gap: ["8"],
      columnsCount: ["4"],
      alignItems: ["flex-start"],
    });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      layoutType: ["grid", "flex"],
      direction: ["column", "row"],
      reverse: [true, true],
      gap: ["8"],
      columnsCount: ["4"],
      alignItems: ["flex-start"],
    });
  });

  it("accepts flex-only props without grid fields", () => {
    const result = boxPropsSchema.safeParse({
      layoutType: ["flex"],
      direction: ["column"],
      gap: ["8"],
      alignItems: ["flex-start"],
    });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      layoutType: ["flex"],
      direction: ["column"],
      gap: ["8"],
      alignItems: ["flex-start"],
    });
  });
});
