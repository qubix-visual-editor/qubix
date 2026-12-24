import type { RichTextHeadingLevel, RichTextMarks } from "./richTextEditingContext";
import type { Editor } from "@tiptap/react";

const HEADING_LEVELS: RichTextHeadingLevel[] = [1, 2, 3];

export function getRichTextMarks(editor: Editor): RichTextMarks {
  const href = editor.getAttributes("link").href;
  const color = editor.getAttributes("textStyle").color;
  let headingLevel: RichTextHeadingLevel | null = null;
  for (const level of HEADING_LEVELS) {
    if (editor.isActive("heading", { level })) {
      headingLevel = level;
      break;
    }
  }

  return {
    bold: editor.isActive("bold"),
    italic: editor.isActive("italic"),
    underline: editor.isActive("underline"),
    bulletList: editor.isActive("bulletList"),
    orderedList: editor.isActive("orderedList"),
    link: editor.isActive("link"),
    linkHref: typeof href === "string" && href.length > 0 ? href : null,
    color: typeof color === "string" && color.length > 0 ? color : null,
    // List/table cells nest a paragraph node; only top-level paragraphs count.
    paragraph:
      editor.isActive("paragraph") &&
      !editor.isActive("bulletList") &&
      !editor.isActive("orderedList") &&
      !editor.isActive("table"),
    headingLevel,
  };
}
