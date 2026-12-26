import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";
import { LayoutPanelLeft } from "lucide-react";

import { Tabs } from "./Tabs";
import { tabsCatalogProps } from "./types";

export const tabsQubixNodesCatalog = defineCatalog([
  defineBlock({
    type: "tabs",
    name: "Tabs",
    description: "Tabbed panels — each tab is a slot for nested blocks",
    layerIcon: <LayoutPanelLeft aria-hidden strokeWidth={2} />,
    component: Tabs,
    props: tabsCatalogProps,
    slot: {
      titlePrefix: "Tab",
    },
    defaultChildren: (createQubixNode) => [createQubixNode("box"), createQubixNode("box")],
  }),
]);
