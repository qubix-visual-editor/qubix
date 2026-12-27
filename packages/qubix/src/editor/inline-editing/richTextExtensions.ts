import Color from "@tiptap/extension-color";
import Link from "@tiptap/extension-link";
import { TableKit } from "@tiptap/extension-table";
import { TextStyle } from "@tiptap/extension-text-style";
import Underline from "@tiptap/extension-underline";
import StarterKit from "@tiptap/starter-kit";

/**
 * TipTap schema for rich text. Keep allowlist in
 * `sanitizeRichTextHtml` in lockstep (p/h1–h3/br/marks, a, ul/ol/li, table/*, span color).
 */
export const createRichTextExtensions = (shared = false) => [
  StarterKit.configure({
    ...(shared ? { undoRedo: false as const } : {}),
    heading: { levels: [1, 2, 3] },
    blockquote: false,
    codeBlock: false,
    code: false,
    horizontalRule: false,
    strike: false,
    link: false,
    underline: false,
  }),
  Underline,
  TextStyle,
  Color,
  Link.configure({
    openOnClick: false,
    autolink: true,
    linkOnPaste: true,
    defaultProtocol: "https",
    protocols: ["http", "https", "mailto", "modal", "action"],
    HTMLAttributes: {
      rel: "noopener noreferrer",
    },
  }),
  TableKit.configure({
    table: {
      resizable: false,
    },
  }),
];

export const richTextExtensions = createRichTextExtensions();
