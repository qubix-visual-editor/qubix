import { textView } from "@qubix-editor/core/adapter";
import { sanitizeRichTextHtml } from "@qubix-editor/core/integration";
import { h } from "vue";

import { builtin, textContent } from "./builtin.js";

export const RichText = builtin("RichText", textView, (view, attrs) => {
  const html = String(attrs.content ?? "");

  return textContent(
    view,
    h("div", {
      "data-rich-text": "",
      "data-variant": view.variant,
      innerHTML: typeof DOMParser === "undefined" ? html : sanitizeRichTextHtml(html),
    }),
  );
});
