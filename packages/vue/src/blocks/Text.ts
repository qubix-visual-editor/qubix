import { textView } from "@qubix-editor/core/adapter";
import { h } from "vue";

import { builtin, textContent } from "./builtin.js";

export const Text = builtin("Text", textView, (view, attrs) =>
  textContent(
    view,
    h(
      "p",
      {
        "data-text": "",
        "data-editable-text": "text",
        "data-variant": view.variant,
      },
      String(attrs.text ?? ""),
    ),
  ),
);
