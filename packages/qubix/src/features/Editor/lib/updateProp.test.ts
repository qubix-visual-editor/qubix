import { describe, expect, it } from "vitest";

import { clearPropForMode, updateProp } from "./updateProp";

describe("updateProp", () => {
  it("creates shared tuple on desktop", () => {
    expect(updateProp(undefined, "desktop", 100)).toEqual([100]);
  });

  it("creates per-device tuple on mobile", () => {
    expect(updateProp(undefined, "mobile", 100)).toEqual([100, 100]);
  });

  it("creates tuple from empty array", () => {
    expect(updateProp([], "desktop", "red")).toEqual(["red"]);
  });

  it("writes null into an existing per-device slot", () => {
    expect(updateProp([100, 200], "desktop", null)).toEqual([null, 200]);
  });
});

describe("clearPropForMode", () => {
  it("removes shared single-value tuple", () => {
    expect(clearPropForMode(["#fff"], "desktop")).toBeUndefined();
    expect(clearPropForMode(["#fff"], "mobile")).toBeUndefined();
  });

  it("removes missing or empty tuple", () => {
    expect(clearPropForMode(undefined, "desktop")).toBeUndefined();
    expect(clearPropForMode([], "mobile")).toBeUndefined();
  });

  it("sets null on the current device slot for per-device tuples", () => {
    expect(clearPropForMode(["#aaa", "#bbb"], "desktop")).toEqual([null, "#bbb"]);
    expect(clearPropForMode(["#aaa", "#bbb"], "mobile")).toEqual(["#aaa", null]);
  });

  it("removes field when both slots become null", () => {
    expect(clearPropForMode([null, "#bbb"], "mobile")).toBeUndefined();
    expect(clearPropForMode(["#aaa", null], "desktop")).toBeUndefined();
  });
});
