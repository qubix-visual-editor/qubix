import { Editor } from "@tiptap/core";
import { afterEach, describe, expect, it } from "vitest";

import { getRichTextMarks } from "./getRichTextMarks";
import { richTextExtensions } from "./richTextExtensions";

function createEditor(content: string) {
  return new Editor({
    extensions: richTextExtensions,
    content,
  });
}

describe("getRichTextMarks", () => {
  let editor: Editor | null = null;

  afterEach(() => {
    editor?.destroy();
    editor = null;
  });

  it("reports paragraph and heading levels", () => {
    editor = createEditor("<p>Hello</p>");
    expect(getRichTextMarks(editor)).toMatchObject({
      paragraph: true,
      headingLevel: null,
    });

    editor.commands.setContent("<h1>Title</h1>");
    expect(getRichTextMarks(editor)).toMatchObject({
      paragraph: false,
      headingLevel: 1,
    });

    editor.commands.setContent("<h2>Subtitle</h2>");
    expect(getRichTextMarks(editor)).toMatchObject({
      paragraph: false,
      headingLevel: 2,
    });

    editor.commands.setContent("<h3>Section</h3>");
    expect(getRichTextMarks(editor)).toMatchObject({
      paragraph: false,
      headingLevel: 3,
    });
  });

  it("does not treat list items as paragraphs", () => {
    editor = createEditor("<ul><li><p>Item</p></li></ul>");
    editor.commands.focus("start");

    expect(getRichTextMarks(editor)).toMatchObject({
      paragraph: false,
      headingLevel: null,
      bulletList: true,
    });
  });

  it("allows setting action:// links", () => {
    editor = createEditor("<p>Action link</p>");
    editor.commands.focus("start");
    editor.commands.setTextSelection({ from: 1, to: 11 });

    expect(editor.commands.setLink({ href: "action://openModal" })).toBe(true);
    expect(editor.getHTML()).toContain('href="action://openModal"');
  });

  it("allows setting modal:// links", () => {
    editor = createEditor("<p>Modal link</p>");
    editor.commands.focus("start");
    editor.commands.setTextSelection({ from: 1, to: 10 });

    expect(editor.commands.setLink({ href: "modal://promo" })).toBe(true);
    expect(editor.getHTML()).toContain('href="modal://promo"');
  });

  it("reports text color marks", () => {
    editor = createEditor("<p>Colored</p>");
    editor.commands.focus("start");
    editor.commands.setTextSelection({ from: 1, to: 8 });

    expect(getRichTextMarks(editor)).toMatchObject({ color: null });

    expect(editor.commands.setColor("#f94f0d")).toBe(true);
    expect(getRichTextMarks(editor)).toMatchObject({ color: "#f94f0d" });
    expect(editor.getHTML()).toContain("color: #f94f0d");

    expect(editor.commands.unsetColor()).toBe(true);
    expect(getRichTextMarks(editor)).toMatchObject({ color: null });
  });
});
