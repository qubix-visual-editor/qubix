import { describe, expect, it, vi } from "vitest";

import { type QubixNode } from "@/validation";

import {
  getLayerDragIds,
  isLayerDropTargetInDraggedIds,
  type MoveFramePayload,
} from "./layerDnDTypes";
import {
  filterTopLevelSelectedIds,
  moveFramesBeforeOrAfter,
  sortIdsByTreeOrder,
} from "./selectionUtils";

type Block = QubixNode<"text", { text: string }> | QubixNode<"box", Record<string, never>>;

function createText(id: string): Extract<Block, { type: "text" }> {
  return {
    id,
    type: "text",
    props: { text: id },
    layout: {},
  } as Extract<Block, { type: "text" }>;
}

function createBox(id: string, children: Block[] = []): Extract<Block, { type: "box" }> {
  return {
    id,
    type: "box",
    props: {},
    layout: {},
    children,
  } as Extract<Block, { type: "box" }>;
}

describe("filterTopLevelSelectedIds", () => {
  it("removes child ids when parent is also selected", () => {
    const child = createText("child");
    const parent = createBox("parent", [child]);
    const sibling = createText("sibling");
    const blocks = [parent, sibling];

    expect(filterTopLevelSelectedIds(["parent", "child", "sibling"], blocks)).toEqual([
      "parent",
      "sibling",
    ]);
  });
});

describe("sortIdsByTreeOrder", () => {
  it("sorts ids by tree traversal order", () => {
    const child = createText("child");
    const parent = createBox("parent", [child]);
    const sibling = createText("sibling");
    const blocks = [parent, sibling];

    expect(sortIdsByTreeOrder(["sibling", "child", "parent"], blocks)).toEqual([
      "parent",
      "child",
      "sibling",
    ]);
  });
});

describe("getLayerDragIds", () => {
  it("returns ids array when present", () => {
    expect(getLayerDragIds({ type: "layer", id: "a", ids: ["a", "b"] })).toEqual(["a", "b"]);
  });

  it("falls back to single id", () => {
    expect(getLayerDragIds({ type: "layer", id: "a", ids: [] })).toEqual(["a"]);
  });
});

describe("isLayerDropTargetInDraggedIds", () => {
  it("matches any dragged id", () => {
    const item = { type: "layer" as const, id: "a", ids: ["a", "b"] };

    expect(isLayerDropTargetInDraggedIds(item, "b")).toBe(true);
    expect(isLayerDropTargetInDraggedIds(item, "c")).toBe(false);
  });
});

describe("moveFramesBeforeOrAfter", () => {
  it("moves multiple root blocks after target with offsets", () => {
    const blocks = [createText("a"), createText("b"), createText("c")];
    const move = vi.fn<(payload: MoveFramePayload) => void>();

    moveFramesBeforeOrAfter(move, ["b", "c"], blocks, 0, null, "after");

    expect(move.mock.calls).toEqual([
      [{ blockId: "b", position: { rootLevelIndex: 1 } }],
      [{ blockId: "c", position: { rootLevelIndex: 2 } }],
    ]);
  });

  it("adjusts target index when moving siblings within same parent", () => {
    const blocks = [createBox("group", [createText("a"), createText("b"), createText("c")])];
    const move = vi.fn<(payload: MoveFramePayload) => void>();

    moveFramesBeforeOrAfter(move, ["a", "b"], blocks, 2, "group", "after");

    expect(move.mock.calls).toEqual([
      [{ blockId: "a", position: { parentBlockId: "group", childIndex: 1 } }],
      [{ blockId: "b", position: { parentBlockId: "group", childIndex: 2 } }],
    ]);
  });
});
