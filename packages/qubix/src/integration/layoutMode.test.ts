import { describe, expect, it } from "vitest";

import { responsiveClass } from "./layoutMode";

describe("responsiveClass", () => {
  it("returns base and mobile classes for mobile mode", () => {
    expect(
      responsiveClass("mobile", {
        base: "grid",
        mobile: "grid-cols-1",
        desktop: "grid-cols-3",
      }),
    ).toBe("grid grid-cols-1");
  });

  it("returns base and desktop classes for desktop mode", () => {
    expect(
      responsiveClass("desktop", {
        base: "grid",
        mobile: "grid-cols-1",
        desktop: "grid-cols-3",
      }),
    ).toBe("grid grid-cols-3");
  });
});
