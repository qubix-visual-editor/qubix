import { describe, expect, it, vi } from "vitest";

import { type CharacteristicsContext } from "../types";

import { createListItemContext } from "./createListItemContext";

function createContextMock(list: unknown[]): {
  ctx: CharacteristicsContext;
  getList: () => unknown[];
  setPropSpy: ReturnType<typeof vi.fn>;
} {
  let localList = list;
  const setPropSpy = vi.fn((key: string, value: unknown) => {
    if (key === "items" && Array.isArray(value)) {
      localList = value;
    }
  });

  const ctx = {
    block: { id: "id", type: "demo", props: { items: localList }, layout: {} },
    props: { items: localList },
    qubixMode: "desktop",
    getProp: (key: string, defaultValue?: unknown) => {
      if (key === "items") return localList;
      return defaultValue;
    },
    setProp: setPropSpy,
    changeFrame: vi.fn(),
  } as unknown as CharacteristicsContext;

  return { ctx, getList: () => localList, setPropSpy };
}

describe("createListItemContext", () => {
  it("reads item field via getProp", () => {
    const { ctx } = createContextMock([{ title: "A" }]);
    const itemCtx = createListItemContext(ctx, "items", 0);

    expect(itemCtx.getProp("title")).toBe("A");
    expect(itemCtx.getProp("missing", "fallback")).toBe("fallback");
  });

  it("writes item field via setProp without mutating source list", () => {
    const source = [{ title: "A", subtitle: "B" }];
    const { ctx, getList, setPropSpy } = createContextMock(source);
    const itemCtx = createListItemContext(ctx, "items", 0);

    itemCtx.setProp("title", "N");

    expect(setPropSpy).toHaveBeenCalledWith("items", [{ title: "N", subtitle: "B" }], {
      responsive: false,
    });
    expect(getList()).toEqual([{ title: "N", subtitle: "B" }]);
    expect(source[0]).toEqual({ title: "A", subtitle: "B" });
  });

  it("always reads fresh value after setProp", () => {
    const { ctx } = createContextMock([{ title: "A" }]);
    const itemCtx = createListItemContext(ctx, "items", 0);

    itemCtx.setProp("title", "B");
    expect(itemCtx.getProp("title")).toBe("B");
  });

  it("writes nested list field via setProp", () => {
    const source = [
      {
        title: "Product",
        links: [
          { label: "Features", href: "#" },
          { label: "Pricing", href: "#" },
        ],
      },
    ];
    const { ctx, getList, setPropSpy } = createContextMock(source);
    const itemCtx = createListItemContext(ctx, "items", 0);

    itemCtx.setProp("links", [{ label: "Docs", href: "/docs" }]);

    expect(setPropSpy).toHaveBeenCalledWith(
      "items",
      [
        {
          title: "Product",
          links: [{ label: "Docs", href: "/docs" }],
        },
      ],
      { responsive: false },
    );
    expect(getList()).toEqual([
      {
        title: "Product",
        links: [{ label: "Docs", href: "/docs" }],
      },
    ]);
  });

  it("deletes optional item keys on clear", () => {
    const { ctx, setPropSpy } = createContextMock([{ title: "A", color: "#000" }]);
    const itemCtx = createListItemContext(ctx, "items", 0);

    itemCtx.setProp("color", undefined, { isOptional: true });

    expect(setPropSpy).toHaveBeenCalledWith("items", [{ title: "A" }], { responsive: false });
    expect(itemCtx.getProp("color")).toBeUndefined();
  });

  it("resets required item keys to defaultValue on clear", () => {
    const { ctx, setPropSpy } = createContextMock([{ title: "Hello" }]);
    const itemCtx = createListItemContext(ctx, "items", 0);

    itemCtx.setProp("title", undefined, {
      isOptional: false,
      defaultValue: "Default title",
    });

    expect(setPropSpy).toHaveBeenCalledWith("items", [{ title: "Default title" }], {
      responsive: false,
    });
    expect(itemCtx.getProp("title")).toBe("Default title");
  });

  it("keeps prior writes when patching the same item twice", () => {
    const { ctx, setPropSpy } = createContextMock([{ title: "A", subtitle: "B" }]);
    const itemCtx = createListItemContext(ctx, "items", 0);

    itemCtx.setProp("title", "N");
    itemCtx.setProp("subtitle", "M");

    expect(setPropSpy).toHaveBeenLastCalledWith("items", [{ title: "N", subtitle: "M" }], {
      responsive: false,
    });
  });
});
