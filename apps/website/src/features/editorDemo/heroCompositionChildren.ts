import type { CreateQubixNodeFromCatalog } from "@qubix-editor/editor/runtime";
import type { QubixNode } from "@qubix-editor/editor/validation";

import type { WebsiteAppQubixNode } from "./types";

function withLayerTitle<Node extends QubixNode>(node: Node, title: string): Node {
  return { ...node, layerTitle: title };
}

/** Seed tree for the Hero canvas slot: Tabs → Box → Text / nested Box / Image. */
export function createHeroCompositionChildren(
  createQubixNode: CreateQubixNodeFromCatalog,
): QubixNode[] {
  const create = createQubixNode as CreateQubixNodeFromCatalog<WebsiteAppQubixNode>;

  const overview = withLayerTitle(
    create("box", {
      children: [
        create("text", {
          props: {
            text: "Drop a Text block inside a tab slot. Edit copy inline on the canvas — no sidebar round-trip.",
          },
        }),
      ],
    }),
    "Overview",
  );

  const layout = withLayerTitle(
    create("box", {
      props: { gap: ["16"] },
      children: [
        create("box", {
          props: { direction: ["row"], gap: ["16"] },
          children: [create("box"), create("box")],
        }),
        create("text", {
          props: {
            text: "Nest Box blocks for grids, rows, and grouped layout inside each tab.",
          },
        }),
      ],
    }),
    "Layout",
  );

  const media = withLayerTitle(
    create("box", {
      props: { gap: ["16"] },
      children: [
        create("image"),
        create("text", {
          props: {
            text: "Slots accept any catalog block — Image, Text, or your own components.",
          },
        }),
      ],
    }),
    "Media",
  );

  return [
    create("tabs", {
      props: { ariaLabel: "Composition demo tabs" },
      children: [overview, layout, media],
    }),
  ];
}
