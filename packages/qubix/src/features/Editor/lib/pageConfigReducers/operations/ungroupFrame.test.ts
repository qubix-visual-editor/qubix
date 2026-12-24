import { describe, expect, it } from "vitest";

import { type QubixNode, type PageConfig } from "@/validation";

import { ungroupFrame } from "./ungroupFrame";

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

function createCarousel(id: string, children: QubixNode[] = []): QubixNode {
  return {
    id,
    type: "carousel",
    children,
  } as QubixNode;
}

function createAccordion(id: string, children: QubixNode[] = []): QubixNode {
  return {
    id,
    type: "accordion",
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

describe("ungroupFrame", () => {
  it("dissolves root flex group and promotes children to root", () => {
    const childA = createText("child-a");
    const childB = createText("child-b");
    const flexGroup = createBox("box-group", [childA, childB]);
    const config = createConfig([flexGroup]);

    const result = ungroupFrame(config, "box-group");

    expect(result.blocks.map((block) => block.id)).toEqual(["child-a", "child-b"]);
  });

  it("dissolves nested flex group inside another flex", () => {
    const innerChild = createText("inner-child");
    const innerBox = createBox("inner-box", [innerChild]);
    const outerSibling = createText("outer-sibling");
    const outerBox = createBox("outer-box", [innerBox, outerSibling]);
    const config = createConfig([outerBox]);

    const result = ungroupFrame(config, "inner-box");

    const outerBoxResult = result.blocks[0];

    expect(outerBoxResult?.type).toBe("box");
    expect(getBoxChildren(outerBoxResult).map((block) => block.id)).toEqual([
      "inner-child",
      "outer-sibling",
    ]);
  });

  it("removes empty flex group", () => {
    const sibling = createText("sibling");
    const emptyBox = createBox("empty-box");
    const config = createConfig([sibling, emptyBox]);

    const result = ungroupFrame(config, "empty-box");

    expect(result.blocks.map((block) => block.id)).toEqual(["sibling"]);
  });

  it("returns unchanged config for carousel", () => {
    const child = createText("child");
    const carousel = createCarousel("carousel", [child]);
    const config = createConfig([carousel]);

    const result = ungroupFrame(config, "carousel");

    expect(result).toBe(config);
  });

  it("returns unchanged config for accordion", () => {
    const panel = createBox("panel");
    const accordion = createAccordion("accordion", [panel]);
    const config = createConfig([accordion]);

    const result = ungroupFrame(config, "accordion");

    expect(result).toBe(config);
  });

  it("returns unchanged config for non-slot block", () => {
    const text = createText("text");
    const config = createConfig([text]);

    const result = ungroupFrame(config, "text");

    expect(result).toBe(config);
  });
});

function getBoxChildren(block: QubixNode | undefined): QubixNode[] {
  if (!block || block.type !== "box" || !("children" in block)) {
    return [];
  }

  return block.children ?? [];
}
