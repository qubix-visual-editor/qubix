import type { Editor } from "@tiptap/react";

export type RichTextHeadingLevel = 1 | 2 | 3;

export type RichTextMarks = {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  bulletList: boolean;
  orderedList: boolean;
  link: boolean;
  linkHref: string | null;
  color: string | null;
  paragraph: boolean;
  headingLevel: RichTextHeadingLevel | null;
};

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
    paragraph:
      editor.isActive("paragraph") &&
      !editor.isActive("bulletList") &&
      !editor.isActive("orderedList") &&
      !editor.isActive("table"),
    headingLevel,
  };
}

export function getEditorSelectionClientRect(editor: Editor): DOMRect | null {
  if (editor.isDestroyed) {
    return null;
  }

  try {
    const { from, to } = editor.state.selection;
    const start = editor.view.coordsAtPos(from);
    const end = editor.view.coordsAtPos(to);
    const left = Math.min(start.left, end.left);
    const right = Math.max(start.right, end.right);
    const top = Math.min(start.top, end.top);
    const bottom = Math.max(start.bottom, end.bottom);

    return new DOMRect(left, top, Math.max(right - left, 0), Math.max(bottom - top, 0));
  } catch {
    return null;
  }
}
