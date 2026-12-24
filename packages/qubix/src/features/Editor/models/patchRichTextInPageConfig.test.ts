import { describe, expect, it } from "vitest";

import { type QubixNode } from "@/validation";

import { prepareEditorPageConfig } from "./editorPageConfig";
import { patchRichTextInBlock, patchRichTextInPageConfig } from "./patchRichTextInPageConfig";

const LEXKIT_HTML =
  "<p class='lexkit-paragraph'><span style='white-space: pre-wrap;'>Линия&nbsp;Hair Therapy создана по тем же принципам, что и знаменитый уход&nbsp;Clarins&nbsp;за лицом: собственное производство во Франции, натуральные компоненты и доказанная эффективность формул. В коллекцию вошли 5 средств.&nbsp;</span></p>";

const CANONICAL_HTML =
  "<p>Линия&nbsp;Hair Therapy создана по тем же принципам, что и знаменитый уход&nbsp;Clarins&nbsp;за лицом: собственное производство во Франции, натуральные компоненты и доказанная эффективность формул. В коллекцию вошли 5 средств.&nbsp;</p>";

function richTextBlock(content: string, id = "rt-1"): QubixNode {
  return {
    id,
    type: "richText",
    props: { content, variant: ["body"] },
    layout: {},
  };
}

describe("patchRichTextInBlock", () => {
  it("normalizes LexKit richText HTML to canonical TipTap HTML", () => {
    const patched = patchRichTextInBlock(richTextBlock(LEXKIT_HTML));

    expect(patched.props).toEqual({
      content: CANONICAL_HTML,
      variant: ["body"],
    });
  });

  it("leaves already-clean HTML unchanged (same reference)", () => {
    const block = richTextBlock(CANONICAL_HTML);
    expect(patchRichTextInBlock(block)).toBe(block);
  });

  it("patches nested richText children", () => {
    const nested = richTextBlock(LEXKIT_HTML, "nested");
    const parent: QubixNode = {
      id: "parent",
      type: "stack",
      props: {},
      layout: {},
      children: [nested],
    };

    const patched = patchRichTextInBlock(parent);

    expect(patched.children?.[0]?.props).toEqual({
      content: CANONICAL_HTML,
      variant: ["body"],
    });
  });

  it("does not touch non-richText content props", () => {
    const block: QubixNode = {
      id: "text-1",
      type: "text",
      props: { content: LEXKIT_HTML },
      layout: {},
    };

    expect(patchRichTextInBlock(block)).toBe(block);
  });
});

describe("patchRichTextInPageConfig", () => {
  it("patches root blocks and modal blocks", () => {
    const config = {
      version: "1.0.0",
      blocks: [richTextBlock(LEXKIT_HTML, "root")],
      modals: {
        promo: {
          blocks: [richTextBlock(LEXKIT_HTML, "modal-rt")],
        },
      },
    };

    const patched = patchRichTextInPageConfig(config);

    expect(patched.blocks[0]?.props).toEqual({
      content: CANONICAL_HTML,
      variant: ["body"],
    });
    expect(patched.modals?.promo?.blocks[0]?.props).toEqual({
      content: CANONICAL_HTML,
      variant: ["body"],
    });
  });

  it("returns the same config reference when nothing changes", () => {
    const config = {
      version: "1.0.0",
      blocks: [richTextBlock(CANONICAL_HTML)],
      modals: {},
    };

    expect(patchRichTextInPageConfig(config)).toBe(config);
  });
});

describe("prepareEditorPageConfig", () => {
  it("sanitizes richText HTML when settling page config", () => {
    const normalized = prepareEditorPageConfig({
      version: "1.0.0",
      blocks: [richTextBlock(LEXKIT_HTML)],
    });

    expect(normalized.modals).toEqual({});
    expect(normalized.blocks[0]?.props).toEqual({
      content: CANONICAL_HTML,
      variant: ["body"],
    });
  });
});
