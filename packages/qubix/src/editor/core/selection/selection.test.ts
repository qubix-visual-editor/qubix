import { describe, expect, it } from "vitest";

import { toggleSelectedIds, activeSelectedId } from "../../../document/selection";

import {
  movableSelectedIds,
  editableSelectedIds,
  firstChildId,
  neighborBlockId,
  selectionForDrag,
  selectionSameType,
  topLevelSelectedIds,
} from "./selection";

import type { PageConfig, QubixNode } from "../../../validation";

const node = (id: string, children?: QubixNode[]): QubixNode => ({
  id,
  type: children ? "box" : "text",
  props: {},
  layout: {},
  ...(children ? { children } : {}),
});

const page = {
  version: "1",
  blocks: [node("a"), node("group", [node("child"), node("other")]), node("b")],
  modals: {},
} as PageConfig;

describe("embedded selection", () => {
  it("toggles ids and keeps an active fallback", () => {
    expect(toggleSelectedIds(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleSelectedIds(["a", "b"], "a")).toEqual(["b"]);
    expect(activeSelectedId(["b"], "a")).toBe("b");
  });

  it("drops nested ids when the parent is also selected", () => {
    expect(topLevelSelectedIds(page.blocks, ["group", "child", "b"])).toEqual(["group", "b"]);
    expect(movableSelectedIds(page, ["child", "other"])).toEqual(["child", "other"]);
  });

  it("drags the whole selection only from a selected layer", () => {
    expect(selectionForDrag(["a", "b"], "a")).toEqual(["a", "b"]);
    expect(selectionForDrag(["a", "b"], "group")).toEqual(["group"]);
  });

  it("allows property edits only when every selected block has the same type", () => {
    expect(selectionSameType(page, ["a", "b"])).toBe(true);
    expect(selectionSameType(page, ["a", "group"])).toBe(false);
    expect(editableSelectedIds(page, ["a", "b"], "b")).toEqual(["a", "b"]);
    expect(editableSelectedIds(page, ["a", "group"], "a")).toEqual([]);
  });

  it("walks neighboring blocks and the first child", () => {
    expect(neighborBlockId(page, null, "a", 1)).toBe("group");
    expect(neighborBlockId(page, null, "child", 1)).toBe("other");
    expect(neighborBlockId(page, null, "a", -1)).toBeUndefined();
    expect(firstChildId(page.blocks[1])).toBe("child");
  });
});
