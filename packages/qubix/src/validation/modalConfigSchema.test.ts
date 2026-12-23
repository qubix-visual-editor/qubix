import { describe, expect, it } from "vitest";

import { DEFAULT_MODAL_WIDTH, modalConfigSchema, resolveModalWidth } from "./types";

describe("modalConfigSchema width", () => {
  it("accepts configs without width", () => {
    const result = modalConfigSchema.safeParse({
      blocks: [],
      title: "Contact",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.width).toBeUndefined();
    }
  });

  it("accepts 400/600/800 widths", () => {
    for (const width of [400, 600, 800] as const) {
      const result = modalConfigSchema.safeParse({
        blocks: [],
        width,
      });

      expect(result.success).toBe(true);

      if (result.success) {
        expect(result.data.width).toBe(width);
      }
    }
  });

  it("rejects unsupported widths", () => {
    const result = modalConfigSchema.safeParse({
      blocks: [],
      width: 500,
    });

    expect(result.success).toBe(false);
  });

  it("resolveModalWidth falls back to default", () => {
    expect(resolveModalWidth(undefined)).toBe(DEFAULT_MODAL_WIDTH);
    expect(resolveModalWidth(600)).toBe(600);
    expect(resolveModalWidth(999)).toBe(DEFAULT_MODAL_WIDTH);
  });
});
