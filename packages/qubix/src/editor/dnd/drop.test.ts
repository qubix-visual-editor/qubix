import { describe, expect, it } from "vitest";

import { applyDrop, positionFor } from "../core/commands/drop";

import type { PageConfig, QubixNode } from "../../validation";

const node = (id: string, children?: QubixNode[]): QubixNode => ({
  id,
  type: children ? "container" : "text",
  props: {},
  layout: {},
  ...(children ? { children } : {}),
});
const page = {
  version: "test",
  pageSettings: { layout: undefined },
  blocks: [node("a"), node("b"), node("c", [node("nested")]), node("empty", [])],
  modals: {},
} as PageConfig;

const layer = (id: string) => ({ type: "layer" as const, id, ids: [id] });
const component = { type: "component" as const, componentType: "text" };

const ids = (nodes?: QubixNode[]) => nodes?.map((item) => item.id);

describe("embedded layer drops", () => {
  it("adjusts indices after removal and ignores no-ops", () => {
    expect(ids(applyDrop(page, layer("a"), { side: "after", id: "b" }, node)?.next.blocks)).toEqual(
      ["b", "a", "c", "empty"],
    );
    expect(positionFor(page, layer("a"), { side: "before", id: "b" })).toBeUndefined();
  });

  it("moves between parents and out to the root", () => {
    const moved = applyDrop(page, layer("nested"), { side: "inside", id: "empty" }, node)!.next;

    expect((moved.blocks[2] as QubixNode).children).toEqual([]);
    expect(ids((moved.blocks[3] as QubixNode).children)).toEqual(["nested"]);
    expect(ids(applyDrop(moved, layer("nested"), { side: "inside" }, node)?.next.blocks)).toEqual([
      "a",
      "b",
      "c",
      "empty",
      "nested",
    ]);
  });

  it("rejects cycles and leaf targets", () => {
    expect(positionFor(page, layer("c"), { side: "after", id: "nested" })).toBeUndefined();
    expect(positionFor(page, component, { side: "inside", id: "a" })).toBeUndefined();
  });

  it("inserts new nodes into empty roots and nested positions", () => {
    expect(
      ids(applyDrop({ ...page, blocks: [] }, component, { side: "inside" }, node)?.next.blocks),
    ).toEqual(["text"]);
    expect(
      ids(
        (
          applyDrop(page, component, { side: "before", id: "nested" }, node)?.next
            .blocks[2] as QubixNode
        ).children,
      ),
    ).toEqual(["text", "nested"]);
  });

  it("moves several selected layers together", () => {
    expect(
      ids(
        applyDrop(
          page,
          { type: "layer", id: "a", ids: ["a", "b"] },
          { side: "after", id: "empty" },
          node,
        )?.next.blocks,
      ),
    ).toEqual(["c", "empty", "a", "b"]);
  });

  it("maps canvas drops through visible neighbors when hidden siblings are omitted", () => {
    const hiddenPage = {
      ...page,
      blocks: [node("a"), { ...node("b"), layout: { hidden: [true] } }, node("c")],
    } as PageConfig;

    expect(
      positionFor(hiddenPage, component, {
        side: "after",
        id: "a",
        visibleIds: ["a", "c"],
      }),
    ).toEqual({ rootLevelIndex: 2 });
    expect(
      positionFor(hiddenPage, component, {
        side: "before",
        id: "c",
        visibleIds: ["a", "c"],
      }),
    ).toEqual({ rootLevelIndex: 2 });
    expect(
      ids(
        applyDrop(hiddenPage, component, { side: "after", id: "a", visibleIds: ["a", "c"] }, node)
          ?.next.blocks,
      ),
    ).toEqual(["a", "b", "text", "c"]);
  });

  it("keeps tree drops on the full sibling list", () => {
    const hiddenPage = {
      ...page,
      blocks: [node("a"), { ...node("b"), layout: { hidden: [true] } }, node("c")],
    } as PageConfig;

    expect(
      positionFor(hiddenPage, component, {
        side: "after",
        id: "a",
        tree: true,
        visibleIds: ["a", "c"],
      }),
    ).toEqual({ rootLevelIndex: 1 });
  });

  it("keeps tree order and moves descendants with their selected parent only once", () => {
    const item = { ...layer("c"), ids: ["nested", "c", "a"] };
    const next = applyDrop(page, item, { side: "after", id: "empty" }, node)!.next;

    expect(ids(next.blocks)).toEqual(["b", "empty", "a", "c"]);
    expect(ids((next.blocks[3] as QubixNode).children)).toEqual(["nested"]);
    expect(positionFor(page, item, { side: "inside", id: "nested" })).toBeUndefined();
  });

  it("ignores an unchanged group and rejects missing sources", () => {
    for (const selected of [
      ["a", "b"],
      ["a", "missing"],
    ]) {
      expect(
        positionFor(page, { ...layer("a"), ids: selected }, { side: "before", id: "c" }),
      ).toBeUndefined();
    }
  });

  it("isolates modal trees", () => {
    const config = {
      ...page,
      modals: { sample: { blocks: [node("m")], title: "Modal" } },
    } as PageConfig;

    expect(positionFor(config, layer("a"), { modalId: "sample", side: "inside" })).toBeUndefined();

    const next = applyDrop(config, component, { modalId: "sample", side: "inside" }, node)!.next;

    expect(next.blocks).toBe(page.blocks);
    expect(ids(next.modals?.sample.blocks)).toEqual(["m", "text"]);
  });
});
