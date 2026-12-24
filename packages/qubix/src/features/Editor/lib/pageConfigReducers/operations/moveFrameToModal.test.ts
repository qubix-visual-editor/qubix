import { describe, expect, it } from "vitest";

import { type QubixNode } from "@/validation";

import { type EditorPageConfig } from "../../../models/editorPageConfig";

import { moveFrameToModal } from "./moveFrameToModal";

function createText(id: string): QubixNode {
  return {
    id,
    type: "text",
  } as QubixNode;
}

function createConfig(params: {
  blocks?: QubixNode[];
  modals?: EditorPageConfig["modals"];
}): EditorPageConfig {
  return {
    version: "test",
    pageSettings: { layout: undefined },
    blocks: params.blocks ?? [],
    modals: params.modals ?? {},
  };
}

describe("moveFrameToModal", () => {
  it("moves block from page to modal root end", () => {
    const source = createText("source");
    const sibling = createText("sibling");
    const existingModalBlock = createText("modal-existing");
    const config = createConfig({
      blocks: [source, sibling],
      modals: {
        "modal-a": {
          blocks: [existingModalBlock],
          title: "Modal A",
        },
      },
    });

    const result = moveFrameToModal(config, null, "modal-a", source.id);

    expect(result.blocks.map((block) => block.id)).toEqual([sibling.id]);
    expect(result.modals["modal-a"]?.blocks.map((block) => block.id)).toEqual([
      existingModalBlock.id,
      source.id,
    ]);
  });

  it("moves block between modals and keeps page unchanged", () => {
    const source = createText("source");
    const targetExisting = createText("target-existing");
    const pageBlock = createText("page");
    const config = createConfig({
      blocks: [pageBlock],
      modals: {
        "modal-a": { blocks: [source], title: "Modal A" },
        "modal-b": { blocks: [targetExisting], title: "Modal B" },
      },
    });

    const result = moveFrameToModal(config, "modal-a", "modal-b", source.id);

    expect(result.blocks.map((block) => block.id)).toEqual([pageBlock.id]);
    expect(result.modals["modal-a"]?.blocks).toEqual([]);
    expect(result.modals["modal-b"]?.blocks.map((block) => block.id)).toEqual([
      targetExisting.id,
      source.id,
    ]);
  });

  it("returns unchanged config for invalid target modal", () => {
    const source = createText("source");
    const config = createConfig({
      blocks: [source],
      modals: {},
    });

    const result = moveFrameToModal(config, null, "missing-modal", source.id);

    expect(result).toBe(config);
  });
});
