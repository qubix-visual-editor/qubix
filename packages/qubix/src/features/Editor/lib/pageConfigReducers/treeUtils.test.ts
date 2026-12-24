import { describe, expect, it } from "vitest";

import { type QubixNode } from "@/validation";

import { updateBlockInTree } from "./treeUtils";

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

describe("updateBlockInTree", () => {
  it("updates a deeply nested block and preserves untouched references", () => {
    const child = createText("child");
    const sibling = createText("sibling");
    const parent = createBox("parent", [child]);
    const blocks = [parent, sibling];

    const result = updateBlockInTree(blocks, child.id, (block) => ({
      ...block,
      layerTitle: "Updated child",
    }));

    const nextParent = result[0] as Extract<Block, { type: "box" }>;
    const nextChild = nextParent.children?.[0];

    expect(result).not.toBe(blocks);
    expect(nextParent).not.toBe(parent);
    expect(nextChild).not.toBe(child);
    expect(nextChild?.layerTitle).toBe("Updated child");
    expect(result[1]).toBe(sibling);
  });

  it("updates only the first block with a matching id", () => {
    const first = createText("duplicate");
    const second = createText("duplicate");
    const blocks = [first, createBox("parent", [second])];

    const result = updateBlockInTree(blocks, "duplicate", (block) => ({
      ...block,
      layerTitle: "Updated first",
    }));

    const parent = result[1] as Extract<Block, { type: "box" }>;
    const nestedDuplicate = parent.children?.[0];

    expect(result[0]?.layerTitle).toBe("Updated first");
    expect(parent).toBe(blocks[1]);
    expect(nestedDuplicate?.layerTitle).toBeUndefined();
  });
});
