import { describe, expect, it, vi } from "vitest";

import { type CharacteristicsContext, type ObjectField } from "../types";

import { createObjectFieldContext } from "./createObjectFieldContext";

function createContextMock(objectValue: Record<string, unknown>): {
  ctx: CharacteristicsContext;
  getObject: () => Record<string, unknown>;
  setPropSpy: ReturnType<typeof vi.fn>;
} {
  let localObject = objectValue;
  const setPropSpy = vi.fn((key: string, value: unknown) => {
    if (key === "meta" && value && typeof value === "object") {
      localObject = value as Record<string, unknown>;
    }
  });

  const ctx = {
    block: { id: "id", type: "demo", props: { meta: localObject }, layout: {} },
    props: { meta: localObject },
    qubixMode: "desktop",
    getProp: (key: string, defaultValue?: unknown) => {
      if (key === "meta") return localObject;
      return defaultValue;
    },
    setProp: setPropSpy,
    changeFrame: vi.fn(),
  } as unknown as CharacteristicsContext;

  return { ctx, getObject: () => localObject, setPropSpy };
}

const metaField = {
  type: "object",
  key: "meta",
  label: "Meta",
  itemFields: [],
  defaultValue: { title: "Default" },
} as ObjectField;

describe("createObjectFieldContext", () => {
  it("writes nested field via setProp without mutating source", () => {
    const source = { title: "A", subtitle: "B" };
    const { ctx, setPropSpy } = createContextMock(source);
    const objectCtx = createObjectFieldContext(ctx, metaField);

    objectCtx.setProp("title", "N");

    expect(setPropSpy).toHaveBeenCalledWith(
      "meta",
      { title: "N", subtitle: "B" },
      { defaultValue: metaField.defaultValue, responsive: false },
    );
    expect(source).toEqual({ title: "A", subtitle: "B" });
  });

  it("deletes optional nested keys on clear", () => {
    const { ctx, setPropSpy } = createContextMock({ title: "A", color: "#000" });
    const objectCtx = createObjectFieldContext(ctx, metaField);

    objectCtx.setProp("color", undefined, { isOptional: true });

    expect(setPropSpy).toHaveBeenCalledWith(
      "meta",
      { title: "A" },
      { defaultValue: metaField.defaultValue, responsive: false },
    );
    expect(objectCtx.getProp("color")).toBeUndefined();
  });

  it("resets required nested keys to defaultValue on clear", () => {
    const { ctx, setPropSpy } = createContextMock({ title: "Hello" });
    const objectCtx = createObjectFieldContext(ctx, metaField);

    objectCtx.setProp("title", undefined, {
      isOptional: false,
      defaultValue: "Default title",
    });

    expect(setPropSpy).toHaveBeenCalledWith(
      "meta",
      { title: "Default title" },
      { defaultValue: metaField.defaultValue, responsive: false },
    );
    expect(objectCtx.getProp("title")).toBe("Default title");
  });
});
