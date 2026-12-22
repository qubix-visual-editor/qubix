import { createQubixNodeFactory, type CatalogTemplate } from "@qubix-editor/editor/runtime";

import { customQubixNodesCatalog, type AppQubixNode } from "./features/customBlocks";

const createCustomQubixNode = createQubixNodeFactory(customQubixNodesCatalog);

const appTemplates = [
  {
    id: "landing-sections",
    title: "Landing sections",
    description: "Feature grid + promo + footer",
    kind: "section",
    blocks: [
      createCustomQubixNode("docFeatureGridSection"),
      createCustomQubixNode("docSplitFeatureSection"),
      createCustomQubixNode("docPricingSection"),
    ],
  },
  {
    id: "landing-page",
    title: "Landing page",
    description: "Complete hero-to-footer starter page",
    kind: "page",
    blocks: [
      createCustomQubixNode("docHeroSection"),
      createCustomQubixNode("docFeatureGridSection"),
      createCustomQubixNode("docSplitFeatureSection"),
      createCustomQubixNode("docPricingSection"),
    ],
  },
] satisfies CatalogTemplate<AppQubixNode>[];

export const options = { templates: appTemplates };
