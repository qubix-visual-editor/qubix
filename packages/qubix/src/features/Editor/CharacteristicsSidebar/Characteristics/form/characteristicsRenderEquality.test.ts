import { describe, expect, it } from "vitest";

import { type QubixNode } from "@/validation";

import { type CharacteristicsContext } from "../types";

import {
  areBlockCharacteristicsEqual,
  areCharacteristicFieldPropsEqual,
  getFieldBoundValue,
} from "./characteristicsRenderEquality";

function createBlock(overrides: Partial<QubixNode> = {}): QubixNode {
  return {
    id: "block-1",
    type: "steps",
    props: { steps: [{ title: "One" }, { title: "Two" }] },
    children: [],
    layout: { paddingTop: "16" },
    ...overrides,
  } as QubixNode;
}

function createContext(
  props: Record<string, unknown>,
  qubixMode: "desktop" | "mobile" = "desktop",
) {
  return {
    block: createBlock({ props }),
    props,
    qubixMode,
    getProp: (key: string, defaultValue?: unknown) => props[key] ?? defaultValue,
    setProp: () => undefined,
    changeFrame: () => undefined,
  } satisfies CharacteristicsContext;
}

describe("areBlockCharacteristicsEqual", () => {
  it("returns false when block reference changes", () => {
    const props = { steps: [] };
    const children: QubixNode[] = [];
    const prevBlock = createBlock({ props, children, layout: { paddingTop: ["16"] } });
    const nextBlock = createBlock({
      props,
      children,
      layout: { paddingTop: ["32"] },
    });

    expect(areBlockCharacteristicsEqual({ block: prevBlock }, { block: nextBlock })).toBe(false);
  });

  it("returns true when block reference is the same", () => {
    const block = createBlock({ props: { steps: [] } });

    expect(areBlockCharacteristicsEqual({ block }, { block })).toBe(true);
  });

  it("returns false when props reference changes", () => {
    const prevBlock = createBlock({ props: { steps: [] } });
    const nextBlock = createBlock({ props: { steps: [{ title: "New" }] } });

    expect(areBlockCharacteristicsEqual({ block: prevBlock }, { block: nextBlock })).toBe(false);
  });

  it("returns false when children reference changes", () => {
    const props = { steps: [] };
    const prevBlock = createBlock({ props, children: [] });
    const nextBlock = createBlock({
      props,
      children: [{ id: "child-1", type: "box", props: {} } as QubixNode],
    });

    expect(areBlockCharacteristicsEqual({ block: prevBlock }, { block: nextBlock })).toBe(false);
  });
});

describe("areCharacteristicFieldPropsEqual", () => {
  const field = {
    type: "list" as const,
    key: "steps",
    label: "Steps",
    itemFields: [],
    defaultValue: [],
  };

  it("returns true when unrelated props change but bound value is unchanged", () => {
    const steps = [{ title: "One" }];
    const prevCtx = createContext({ steps, title: "A" });
    const nextCtx = createContext({ steps, title: "B" });

    expect(areCharacteristicFieldPropsEqual({ field, ctx: prevCtx }, { field, ctx: nextCtx })).toBe(
      true,
    );
  });

  it("returns false when bound link value changes on the props snapshot", () => {
    const linkField = {
      type: "link" as const,
      key: "link",
      label: "Link",
    };
    const prevCtx = createContext({ link: { href: "#", isNewTab: false } });
    const nextCtx = createContext({ link: { href: "action://addToCart", isNewTab: false } });

    expect(
      areCharacteristicFieldPropsEqual(
        { field: linkField, ctx: prevCtx },
        { field: linkField, ctx: nextCtx },
      ),
    ).toBe(false);
  });

  it("does not treat live getProp stateRef as the equality source", () => {
    const linkField = {
      type: "link" as const,
      key: "link",
      label: "Link",
    };
    const latestProps = { link: { href: "action://addToCart", isNewTab: false } };
    const prevCtx = {
      ...createContext({ link: { href: "#", isNewTab: false } }),
      // Simulate useBlockCharacteristics getProp that always reads the latest ref.
      getProp: (key: string, defaultValue?: unknown) =>
        (latestProps as Record<string, unknown>)[key] ?? defaultValue,
    };
    const nextCtx = createContext(latestProps);

    expect(
      areCharacteristicFieldPropsEqual(
        { field: linkField, ctx: prevCtx },
        { field: linkField, ctx: nextCtx },
      ),
    ).toBe(false);
  });

  it("returns true when props and bound list value are unchanged", () => {
    const props = { steps: [{ title: "One" }], title: "A" };
    const ctx = createContext(props);

    expect(areCharacteristicFieldPropsEqual({ field, ctx }, { field, ctx })).toBe(true);
  });

  it("returns false when bound list value changes", () => {
    const prevCtx = createContext({ steps: [{ title: "One" }] });
    const nextCtx = createContext({ steps: [{ title: "Two" }] });

    expect(areCharacteristicFieldPropsEqual({ field, ctx: prevCtx }, { field, ctx: nextCtx })).toBe(
      false,
    );
  });

  it("returns false for custom fields without key when props reference changes", () => {
    const customField = {
      type: "custom" as const,
      render: () => null,
    };
    const prevCtx = createContext({ title: "A" });
    const nextCtx = createContext({ title: "B" });

    expect(
      areCharacteristicFieldPropsEqual(
        { field: customField, ctx: prevCtx },
        { field: customField, ctx: nextCtx },
      ),
    ).toBe(false);
  });
});

describe("getFieldBoundValue", () => {
  it("reads list values without responsive resolution", () => {
    const ctx = createContext({ steps: [{ title: "One" }] });

    expect(
      getFieldBoundValue(ctx, {
        type: "list",
        key: "steps",
        label: "Steps",
        itemFields: [],
        defaultValue: [],
      }),
    ).toEqual([{ title: "One" }]);
  });
});
