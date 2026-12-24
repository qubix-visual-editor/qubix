import { describe, expect, it } from "vitest";

import { applyNestedRecordPropWrite, resolveSetPropWriteValue } from "./setPropWriteValue";

describe("resolveSetPropWriteValue", () => {
  it("resets required fields to defaultValue on clear", () => {
    expect(
      resolveSetPropWriteValue(undefined, { isOptional: false, defaultValue: "Default" }),
    ).toBe("Default");
    expect(resolveSetPropWriteValue(null, { isOptional: false, defaultValue: "Default" })).toBe(
      "Default",
    );
  });

  it("keeps clear sentinel for optional fields", () => {
    expect(resolveSetPropWriteValue(undefined, { isOptional: true })).toBeUndefined();
    expect(resolveSetPropWriteValue(null, { isOptional: true })).toBeNull();
  });
});

describe("applyNestedRecordPropWrite", () => {
  it("deletes optional keys on clear without mutating source", () => {
    const source = { title: "A", color: "#000" };
    const next = applyNestedRecordPropWrite(source, "color", undefined, { isOptional: true });

    expect(next).toEqual({ title: "A" });
    expect(source).toEqual({ title: "A", color: "#000" });
  });

  it("resets required keys to defaultValue on clear", () => {
    const source = { title: "Hello" };
    const next = applyNestedRecordPropWrite(source, "title", undefined, {
      isOptional: false,
      defaultValue: "Default title",
    });

    expect(next).toEqual({ title: "Default title" });
  });

  it("writes non-clear values", () => {
    const next = applyNestedRecordPropWrite({ title: "A" }, "title", "B");
    expect(next).toEqual({ title: "B" });
  });
});
