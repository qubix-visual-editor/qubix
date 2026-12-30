import { describe, expect, it } from "vitest";

import { filterHiddenQubixNodes } from "../integration/filterHiddenBlocks";

import { hiddenOn, revealHidden, toggleHidden } from "./visibility";

import type { QubixNode } from "../validation";

function block(hidden?: (boolean | null)[]): QubixNode {
  return { id: "test", type: "text", layout: { hidden }, props: {} };
}

describe("visibility in the embedded editor", () => {
  it("distinguishes shared, desktop and mobile flags", () => {
    expect(hiddenOn(block([true]))).toBe("both");
    expect(hiddenOn(block([true, true]))).toBe("both");
    expect(hiddenOn(block([true, null]))).toBe("desktop");
    expect(hiddenOn(block([false, true]))).toBe("mobile");
    expect(hiddenOn(block([null, false]))).toBeUndefined();
  });
  it("only toggles the chosen device", () => {
    expect(toggleHidden(block(), "desktop")).toEqual([true, false]);
    expect(toggleHidden(block([true]), "mobile")).toEqual([true, false]);
    expect(toggleHidden(block([false, true]), "desktop")).toEqual([true]);
    expect(toggleHidden(block([null, true]), "mobile")).toBeUndefined();
  });
  it("shows nested blocks while keeping the saved tree filtered outside editing", () => {
    const child = block([null, true]);
    const parent = { ...block([true, false]), id: "parent", children: [child] };
    const normal = block();
    const tree = [parent, normal];
    const visible = revealHidden(tree);

    expect(visible[1]).toBe(normal);

    for (const mode of ["desktop", "mobile"] as const) {
      expect(filterHiddenQubixNodes(visible, mode)[0].children).toHaveLength(1);
    }

    expect(filterHiddenQubixNodes(tree, "desktop")).toEqual([normal]);
    expect(filterHiddenQubixNodes(tree, "mobile")[0].children).toEqual([]);
    expect(child.layout.hidden).toEqual([null, true]);
  });
});
