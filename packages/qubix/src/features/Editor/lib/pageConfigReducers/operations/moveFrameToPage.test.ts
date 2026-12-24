import { describe, expect, it } from "vitest";

import { type QubixNode } from "@/validation";

import { type EditorPageConfig } from "../../../models/editorPageConfig";

import { moveFrameToPage } from "./moveFrameToPage";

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

describe("moveFrameToPage", () => {
  it("moves block from modal to page root end", () => {
    const pageBlock = createText("page-block");
    const modalBlock = createText("modal-block");
    const config = createConfig({
      blocks: [pageBlock],
      modals: {
        "modal-a": { blocks: [modalBlock], title: "Modal A" },
      },
    });

    const result = moveFrameToPage(config, "modal-a", modalBlock.id);

    expect(result.blocks.map((block) => block.id)).toEqual([pageBlock.id, modalBlock.id]);
    expect(result.modals["modal-a"]?.blocks).toEqual([]);
  });

  it("returns unchanged config when source context is page", () => {
    const pageBlock = createText("page-block");
    const config = createConfig({
      blocks: [pageBlock],
      modals: {},
    });

    const result = moveFrameToPage(config, null, pageBlock.id);

    expect(result).toBe(config);
  });
});
