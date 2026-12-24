import { defineQubixNodes } from "@qubix-editor/editor/runtime";
import { LayoutPanelLeft } from "lucide-react";

import { asCatalogComponent } from "../../features/editorDemo/utils/asCatalogComponent";

import { Tabs } from "./Tabs";
import { tabsCatalogProps } from "./types";

export const tabsQubixNodesCatalog = defineQubixNodes({
  tabs: {
    name: "Tabs",
    description: "Tabbed panels — each tab is a slot for nested blocks",
    layerIcon: <LayoutPanelLeft aria-hidden strokeWidth={2} />,
    component: asCatalogComponent(Tabs),
    props: tabsCatalogProps,
    slot: {
      titlePrefix: "Tab",
    },
    defaultChildren: (createQubixNode) => [createQubixNode("box"), createQubixNode("box")],
  },
});
