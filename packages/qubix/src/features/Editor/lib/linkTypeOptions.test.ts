import { describe, expect, it } from "vitest";

import { buildLinkTypeOptions, normalizeActionNames } from "./linkTypeOptions";

describe("linkTypeOptions action names normalization", () => {
  it("trims, deduplicates and drops empty action names", () => {
    expect(normalizeActionNames([" addToCart ", "addToCart", "", "  ", "openModal"])).toEqual([
      "addToCart",
      "openModal",
    ]);
  });

  it("builds unique action options from normalized action names", () => {
    const options = buildLinkTypeOptions({}, [" addToCart ", "addToCart", ""]);
    const actionOptions = options.filter((option) => option.id.startsWith("action:"));

    expect(actionOptions).toHaveLength(1);
    expect(actionOptions[0]?.id).toBe("action:addToCart");
  });
});
