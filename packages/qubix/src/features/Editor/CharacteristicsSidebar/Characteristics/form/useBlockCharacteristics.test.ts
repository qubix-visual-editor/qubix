import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { type QubixNode } from "@/validation";

import { useBlockCharacteristics } from "./useBlockCharacteristics";

const patchFrame = vi.fn();

vi.mock("effector-react", () => ({
  useUnit: (store: unknown) => {
    if (store === "$mode") return "desktop";
    return vi.fn();
  },
}));

vi.mock("../../../lib/useFramePatch", () => ({
  useFramePatch: () => patchFrame,
}));

vi.mock("../../../models", () => ({
  frameChanged: {},
  $mode: "$mode",
}));

function createBlock(props: Record<string, unknown>): QubixNode {
  return {
    id: "block-1",
    type: "banner",
    props,
    children: [],
    layout: {},
  } as QubixNode;
}

describe("useBlockCharacteristics", () => {
  it("setProp reads the latest props snapshot", () => {
    patchFrame.mockClear();

    const initialBlock = createBlock({ title: "A", subtitle: "B" });
    const { result, rerender } = renderHook(({ block }) => useBlockCharacteristics(block), {
      initialProps: { block: initialBlock },
    });

    const updatedBlock = createBlock({ title: "A", subtitle: "Updated" });
    rerender({ block: updatedBlock });

    result.current.setProp("title", "C");

    expect(patchFrame).toHaveBeenCalledWith({
      props: { title: "C" },
    });
  });

  it("deletes optional props on clear", () => {
    patchFrame.mockClear();

    const block = createBlock({ color: ["#000"] });
    const { result } = renderHook(() => useBlockCharacteristics(block));

    result.current.setProp("color", undefined, { responsive: true, isOptional: true });

    expect(patchFrame).toHaveBeenCalledWith({
      props: { color: undefined },
    });
  });

  it("resets required props to defaultValue on clear", () => {
    patchFrame.mockClear();

    const block = createBlock({ title: "Hello" });
    const { result } = renderHook(() => useBlockCharacteristics(block));

    result.current.setProp("title", undefined, {
      isOptional: false,
      defaultValue: "Default title",
    });

    expect(patchFrame).toHaveBeenCalledWith({
      props: { title: "Default title" },
    });
  });
});
