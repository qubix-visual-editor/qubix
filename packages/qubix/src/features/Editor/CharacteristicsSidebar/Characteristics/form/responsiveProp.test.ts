import { describe, expect, it } from "vitest";

import { buildResponsivePropNextValue, resolveResponsivePropValue } from "./responsiveProp";

describe("responsiveProp", () => {
  describe("buildResponsivePropNextValue", () => {
    it("writes tuple on first change when responsive is true", () => {
      expect(buildResponsivePropNextValue(undefined, "desktop", "justify", true)).toEqual([
        "justify",
      ]);
    });

    it("updates existing tuple when responsive is true", () => {
      expect(buildResponsivePropNextValue(["left"], "desktop", "center", true)).toEqual(["center"]);
    });

    it("normalizes legacy scalar to tuple when responsive is true", () => {
      expect(buildResponsivePropNextValue("justify", "desktop", "center", true)).toEqual([
        "center",
      ]);
    });

    it("writes scalar when responsive is false", () => {
      expect(buildResponsivePropNextValue(undefined, "desktop", "Hero", false)).toBe("Hero");
    });

    it("infers responsive mode from existing tuple value", () => {
      expect(buildResponsivePropNextValue(["left"], "desktop", "right")).toEqual(["right"]);
    });

    it("removes shared color on clear", () => {
      expect(buildResponsivePropNextValue(["#000"], "desktop", undefined, true)).toBeUndefined();
    });

    it("nulls device slot on clear for per-device color", () => {
      expect(buildResponsivePropNextValue(["#000", "#fff"], "mobile", null, true)).toEqual([
        "#000",
        null,
      ]);
    });

    it("removes non-responsive value on clear", () => {
      expect(buildResponsivePropNextValue("#000", "desktop", undefined, false)).toBeUndefined();
    });
  });

  describe("resolveResponsivePropValue", () => {
    it("reads tuple value for current mode when responsive is true", () => {
      expect(resolveResponsivePropValue(["left", "right"], "mobile", true)).toBe("right");
    });

    it("reads legacy scalar when responsive is true", () => {
      expect(resolveResponsivePropValue("justify", "desktop", true)).toBe("justify");
    });

    it("returns raw scalar when responsive is false", () => {
      expect(resolveResponsivePropValue("Hero", "desktop", false)).toBe("Hero");
    });

    it("treats null slot as unset", () => {
      expect(resolveResponsivePropValue(["#000", null], "mobile", true)).toBeUndefined();
    });

    it("treats empty tuple as unset", () => {
      expect(resolveResponsivePropValue([], "desktop", true)).toBeUndefined();
    });
  });
});
