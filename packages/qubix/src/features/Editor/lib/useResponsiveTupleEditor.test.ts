import { describe, expect, it } from "vitest";

import { updateProp } from "./updateProp";
import { resolveResponsiveTupleUpdate } from "./useResponsiveTupleEditor";

describe("resolveResponsiveTupleUpdate", () => {
  it("nulls the current device slot when clearOnUndefined is true for per-device tuples", () => {
    const tuple = updateProp(undefined, "mobile", "#ffffff");

    expect(
      resolveResponsiveTupleUpdate(tuple, undefined, "mobile", { clearOnUndefined: true }),
    ).toEqual(["#ffffff", null]);
  });

  it("removes shared tuple when clearOnUndefined is true", () => {
    const tuple = updateProp(undefined, "desktop", "#ffffff");

    expect(
      resolveResponsiveTupleUpdate(tuple, undefined, "desktop", { clearOnUndefined: true }),
    ).toBeUndefined();
  });

  it("leaves the tuple unchanged when undefined is passed without clearOnUndefined", () => {
    const tuple = updateProp(undefined, "desktop", "#ffffff");

    expect(resolveResponsiveTupleUpdate(tuple, undefined, "desktop")).toEqual(["#ffffff"]);
  });
});
