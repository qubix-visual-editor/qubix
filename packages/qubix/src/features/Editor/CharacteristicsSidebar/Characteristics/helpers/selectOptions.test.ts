import { describe, expect, it } from "vitest";

import { getSelectOptionByKey } from "./selectOptions";

describe("selectOptions", () => {
  it("resolves select options by rendered key without losing number values", () => {
    const option = getSelectOptionByKey([1, 2, 3], "2");

    expect(option).toBe(2);
    expect(typeof option).toBe("number");
  });

  it("returns undefined for unknown select keys", () => {
    expect(getSelectOptionByKey(["small", "medium"], "large")).toBeUndefined();
  });
});
