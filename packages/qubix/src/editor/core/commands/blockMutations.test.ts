import { describe, expect, it } from "vitest";

import { getBlockChildren } from "../../../document/isSlot";

import {
  actionBlockIds,
  duplicateBlocks,
  moveSelectedBlocks,
  pasteBlock,
  patchBlocks,
  removeBlocks,
  renameBlock,
  selectionAfterRemove,
} from "./blockMutations";

import type { PageConfig, QubixNode } from "../../../validation";

const node = (id: string, extras: Partial<QubixNode> = {}): QubixNode => ({
  id,
  type: extras.children ? "box" : "text",
  props: extras.props ?? {},
  layout: extras.layout ?? {},
  ...extras,
});

const page = {
  version: "1.0.0",
  blocks: [node("a"), node("group", { type: "box", children: [node("child")] }), node("b")],
  modals: {
    dialog: {
      title: "Dialog",
      blocks: [node("modal-text")],
    },
  },
} as PageConfig;

const environment = {
  resolvedCatalog: [{ type: "text", editor: { name: "Text" } }],
};

describe("block mutations", () => {
  it("duplicates a block after the original and keeps nested copies independent", () => {
    const { config, copies } = duplicateBlocks(page, ["group"]);
    expect(copies).toHaveLength(1);
    expect(config.blocks.map((block) => block.id)).toEqual(["a", "group", copies[0], "b"]);
    expect(getBlockChildren(config.blocks[2]!)[0]?.id).not.toBe("child");
  });

  it("removes blocks from the page and from a modal", () => {
    const next = removeBlocks(page, ["a", "modal-text"]);
    expect(next.blocks.map((block) => block.id)).toEqual(["group", "b"]);
    expect(next.modals.dialog.blocks).toEqual([]);
  });

  it("patches matching blocks by type", () => {
    const next = patchBlocks(page, ["a", "b"], { props: { text: "Hi" } });
    expect(next.blocks[0]?.props).toEqual({ text: "Hi" });
    expect(next.blocks[2]?.props).toEqual({ text: "Hi" });
  });

  it("stores a custom layer title and drops it when the name matches the catalog", () => {
    expect(renameBlock(page, environment, "a", "Hero").blocks[0]?.layerTitle).toBe("Hero");
    expect(renameBlock(page, environment, "a", "Text").blocks[0]?.layerTitle).toBeUndefined();
    expect(renameBlock(page, environment, "missing", "Hero")).toBe(page);
  });

  it("selects remaining ids, then the parent, after a removal", () => {
    const next = removeBlocks(page, ["a"]);
    expect(selectionAfterRemove(next, ["a", "b"], "a", undefined)).toEqual({
      ids: ["b"],
      active: "b",
    });
    expect(
      selectionAfterRemove(removeBlocks(page, ["child"]), ["child"], "child", "group"),
    ).toEqual({
      ids: ["group"],
      active: "group",
    });
  });

  it("uses the movable multi-selection when the action starts from a selected block", () => {
    expect(actionBlockIds(page, ["a", "b"], "a")).toEqual(["a", "b"]);
    expect(actionBlockIds(page, ["a"], "b")).toEqual(["b"]);
  });

  it("pastes a cloned block after a leaf and inside a slot", () => {
    const afterLeaf = pasteBlock(page, node("src", { props: { text: "Hi" } }), "a");
    expect(afterLeaf.config.blocks.map((block) => block.id)).toEqual([
      "a",
      afterLeaf.id,
      "group",
      "b",
    ]);
    expect(afterLeaf.id).not.toBe("src");

    const intoSlot = pasteBlock(page, node("src"), "group");
    expect(getBlockChildren(intoSlot.config.blocks[1]!).map((block) => block.id)).toEqual([
      "child",
      intoSlot.id,
    ]);
  });

  it("moves every selected sibling together", () => {
    const next = moveSelectedBlocks(page, ["group", "b"], -1);
    expect(next.blocks.map((block) => block.id)).toEqual(["group", "b", "a"]);
  });
});
