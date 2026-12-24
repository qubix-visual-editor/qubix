import { describe, expect, it } from "vitest";

import { formatPaddingPixels } from "./paddingValue";
import { updateProp } from "./updateProp";

describe("useBlockPaddingResize padding tuple updates", () => {
  it("stores explicit 0 for mobile override when desktop padding exists", () => {
    const result = updateProp(["200"], "mobile", formatPaddingPixels(0));

    expect(result).toEqual(["200", "0"]);
  });

  it("replaces mobile override with explicit 0", () => {
    const result = updateProp(["200", "50"], "mobile", formatPaddingPixels(0));

    expect(result).toEqual(["200", "0"]);
  });

  it("stores explicit 0 for desktop", () => {
    const result = updateProp(["200"], "desktop", formatPaddingPixels(0));

    expect(result).toEqual(["0"]);
  });
});
