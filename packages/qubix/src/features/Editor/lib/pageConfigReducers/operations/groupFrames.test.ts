import { beforeEach, describe, expect, it } from "vitest";

import { type QubixNode, type PageConfig } from "@/validation";

import { configureCreateFrameByComponentType } from "../../createFrameByComponentType";

import { groupFrames } from "./groupFrames";

function createText(id: string): QubixNode {
  return {
    id,
    type: "text",
  } as QubixNode;
}

function createBox(id: string, children: QubixNode[] = []): QubixNode {
  return {
    id,
    type: "box",
    children,
  } as QubixNode;
}

function createConfig(blocks: QubixNode[]): PageConfig {
  return {
    version: "1.0.0",
    blocks,
    modals: {},
  };
}

describe("groupFrames", () => {
  beforeEach(() => {
    let boxCounter = 0;

    configureCreateFrameByComponentType((componentType) => {
      if (componentType === "box") {
        boxCounter += 1;

        return {
          id: `new-box-${boxCounter}`,
          type: "box",
          children: [],
        } as unknown as QubixNode;
      }

      throw new Error(`Unknown componentType: ${componentType}`);
    });
  });

  it("groups root siblings into a new box at the first selected index", () => {
    const childA = createText("child-a");
    const childB = createText("child-b");
    const childC = createText("child-c");
    const config = createConfig([childA, childB, childC]);

    const result = groupFrames(config, ["child-b", "child-c"]);

    expect(result).not.toBeNull();
    expect(result?.groupId).toBe("new-box-1");
    expect(result?.config.blocks.map((block) => block.id)).toEqual(["child-a", "new-box-1"]);
    expect(getBoxChildren(result?.config.blocks[1]).map((block) => block.id)).toEqual([
      "child-b",
      "child-c",
    ]);
  });

  it("groups nested siblings inside another box", () => {
    const innerChildA = createText("inner-a");
    const innerChildB = createText("inner-b");
    const outerSibling = createText("outer-sibling");
    const outerBox = createBox("outer-box", [innerChildA, innerChildB, outerSibling]);
    const config = createConfig([outerBox]);

    const result = groupFrames(config, ["inner-a", "inner-b"]);

    expect(result).not.toBeNull();
    expect(result?.groupId).toBe("new-box-1");

    const outerBoxResult = result?.config.blocks[0];

    expect(outerBoxResult?.type).toBe("box");
    expect(getBoxChildren(outerBoxResult).map((block) => block.id)).toEqual([
      "new-box-1",
      "outer-sibling",
    ]);
    expect(getBoxChildren(getBoxChildren(outerBoxResult)[0]).map((block) => block.id)).toEqual([
      "inner-a",
      "inner-b",
    ]);
  });

  it("supports non-contiguous sibling selection", () => {
    const childA = createText("child-a");
    const childB = createText("child-b");
    const childC = createText("child-c");
    const config = createConfig([childA, childB, childC]);

    const result = groupFrames(config, ["child-a", "child-c"]);

    expect(result).not.toBeNull();
    expect(result?.config.blocks.map((block) => block.id)).toEqual(["new-box-1", "child-b"]);
    expect(getBoxChildren(result?.config.blocks[0]).map((block) => block.id)).toEqual([
      "child-a",
      "child-c",
    ]);
  });

  it("returns null for a single selected block", () => {
    const child = createText("child");
    const config = createConfig([child]);

    expect(groupFrames(config, ["child"])).toBeNull();
  });

  it("returns null when selected blocks have different parents", () => {
    const innerChild = createText("inner-child");
    const innerBox = createBox("inner-box", [innerChild]);
    const rootSibling = createText("root-sibling");
    const config = createConfig([innerBox, rootSibling]);

    expect(groupFrames(config, ["inner-child", "root-sibling"])).toBeNull();
  });

  it("returns null when parent and child are selected and only one top-level id remains", () => {
    const innerChild = createText("inner-child");
    const parent = createBox("parent", [innerChild]);
    const config = createConfig([parent]);

    expect(groupFrames(config, ["parent", "inner-child"])).toBeNull();
  });

  it("returns null for empty selection", () => {
    const config = createConfig([createText("child")]);

    expect(groupFrames(config, [])).toBeNull();
  });
});

function getBoxChildren(block: QubixNode | undefined): QubixNode[] {
  if (!block || block.type !== "box" || !("children" in block)) {
    return [];
  }

  return block.children ?? [];
}
