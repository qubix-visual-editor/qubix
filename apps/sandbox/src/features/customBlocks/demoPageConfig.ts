import { createQubixNodeFactory } from "@qubix-editor/editor/runtime";
import type { PageConfigWithQubixNodes } from "@qubix-editor/editor/validation";

import { customQubixNodesCatalog } from "./customBlocks.catalog";
import type { CustomQubixNode } from "./types";

const createCustomQubixNode = createQubixNodeFactory(customQubixNodesCatalog);

export const demoPageConfig: PageConfigWithQubixNodes<CustomQubixNode> = {
  version: "1.0.0",
  blocks: [
    createCustomQubixNode("docHeroSection"),
    createCustomQubixNode("docFeatureGridSection"),
    createCustomQubixNode("docSplitFeatureSection"),
    createCustomQubixNode("docPricingSection"),
  ],
  modals: {},
};

export const emptyPageConfig: PageConfigWithQubixNodes<CustomQubixNode> = {
  version: "1.0.0",
  blocks: [],
  modals: {},
};
