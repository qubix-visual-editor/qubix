import { boxView } from "@qubix-editor/core/adapter";
import { getQubixDropParentProps } from "@qubix-editor/core/integration";
import { h } from "vue";

import { RenderBlockChildren } from "../renderer.js";

import { builtin, linkProps } from "./builtin.js";

export const Box = builtin("Box", boxView, (view, attrs) =>
  h(
    view.href ? "a" : "div",
    {
      ...linkProps(view),
      ...getQubixDropParentProps(view.direction, { reverse: view.reverse }),
      class: "qubix-layout-container",
      style: view.boxStyle,
    },
    [
      h(RenderBlockChildren, {
        children: attrs.children,
        dropCells: true,
        row: view.row,
      }),
    ],
  ),
);
