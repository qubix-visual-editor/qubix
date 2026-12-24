import { describe, expect, it } from "vitest";

import { type QubixNode } from "@/validation";

import { type EditorPageConfig } from "../models/editorPageConfig";

import { countModalReferences } from "./modalReferences";

function textBlock(text: string, children: QubixNode[] = []): QubixNode {
  return {
    type: "text",
    props: { text },
    children,
  } as unknown as QubixNode;
}

function buttonBlock(href: string): QubixNode {
  return {
    type: "button",
    props: {
      text: "Open",
      link: { href },
    },
  } as unknown as QubixNode;
}

function createConfig(blocks: QubixNode[], modalBlocks: QubixNode[] = []): EditorPageConfig {
  return {
    version: "test",
    blocks,
    pageSettings: {},
    modals: {
      modalA: {
        title: "Modal A",
        blocks: modalBlocks,
      },
    },
  } as EditorPageConfig;
}

describe("countModalReferences", () => {
  it("counts links in text and button blocks in root, nested blocks and modals", () => {
    const config = createConfig(
      [
        textBlock("Open modal://promo and about:blank#editor-modal:promo"),
        buttonBlock("modal://promo"),
        textBlock("", [textBlock("about:blank#editor-modal:promo")]),
      ],
      [textBlock("modal://promo in modal"), buttonBlock("modal://promo")],
    );

    expect(countModalReferences(config, "promo")).toBe(6);
  });

  it("ignores non-modal links and unknown modal ids", () => {
    const config = createConfig([textBlock("https://example.com modal://other-modal")]);

    expect(countModalReferences(config, "promo")).toBe(0);
  });
});
