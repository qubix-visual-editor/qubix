import { describe, expect, it } from "vitest";

import { pasteBlock, patchBlocks } from "./blockMutations";
import { sanitizeRichTextBlock, sanitizeRichTextPage } from "./sanitizeRichTextBlock";

import type { PageConfig, QubixNode } from "../../../validation";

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

describe("sanitizeRichTextBlock", () => {
  it("normalizes LexKit richText HTML to canonical TipTap HTML", () => {
    const patched = sanitizeRichTextBlock(richTextBlock(LEXKIT_HTML));

    expect(patched.props).toEqual({
      content: CANONICAL_HTML,
      variant: ["body"],
    });
  });

  it("leaves already-clean HTML unchanged (same reference)", () => {
    const block = richTextBlock(CANONICAL_HTML);

    expect(sanitizeRichTextBlock(block)).toBe(block);
  });

  it("patches nested richText children", () => {
    const nested = richTextBlock(LEXKIT_HTML, "nested");
    const parent: QubixNode = {
      id: "parent",
      type: "box",
      props: {},
      layout: {},
      children: [nested],
    };

    const patched = sanitizeRichTextBlock(parent);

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

    expect(sanitizeRichTextBlock(block)).toBe(block);
  });
});

describe("sanitizeRichTextPage", () => {
  it("patches root blocks and modal blocks", () => {
    const config = {
      version: "1.0.0",
      blocks: [richTextBlock(LEXKIT_HTML, "root")],
      modals: {
        promo: {
          title: "Promo",
          blocks: [richTextBlock(LEXKIT_HTML, "modal-rt")],
        },
      },
    } as PageConfig;

    const patched = sanitizeRichTextPage(config);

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
    } as PageConfig;

    expect(sanitizeRichTextPage(config)).toBe(config);
  });
});

describe("richText write path", () => {
  const page = {
    version: "1.0.0",
    blocks: [richTextBlock("<p>Hi</p>", "rt")],
    modals: {},
  } as PageConfig;

  it("sanitizes richText HTML on patch", () => {
    const next = patchBlocks(page, ["rt"], { props: { content: LEXKIT_HTML } });

    expect(next.blocks[0]?.props).toEqual({
      content: CANONICAL_HTML,
      variant: ["body"],
    });
  });

  it("sanitizes richText HTML on paste", () => {
    const pasted = pasteBlock(page, richTextBlock(LEXKIT_HTML, "src"), "rt");

    expect(pasted.config.blocks[1]?.props).toEqual({
      content: CANONICAL_HTML,
      variant: ["body"],
    });
  });
});
