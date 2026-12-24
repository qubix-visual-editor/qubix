import { createQubixNodeFactory } from "@qubix-editor/editor/runtime";
import type { PageConfigWithQubixNodes } from "@qubix-editor/editor/validation";

import type { WebsiteAppQubixNode } from "./types";
import { fullWebsiteCatalog } from "./websiteRuntime";

const createWebsiteAppQubixNode = createQubixNodeFactory(fullWebsiteCatalog);

export const websiteDemoPageConfig: PageConfigWithQubixNodes<WebsiteAppQubixNode> = {
  version: "1.0.0",
  blocks: [
    createWebsiteAppQubixNode("docHeroSection"),
    createWebsiteAppQubixNode("docWorkflowShowcaseSection"),
    createWebsiteAppQubixNode("docFeaturesSection"),
    createWebsiteAppQubixNode("docDesignSystemShowcaseSection"),
    createWebsiteAppQubixNode("docCanvasShowcaseSection"),
    createWebsiteAppQubixNode("docCompositionShowcaseSection"),
    createWebsiteAppQubixNode("docIntegrationsSection"),
    createWebsiteAppQubixNode("docCompareSection"),
    createWebsiteAppQubixNode("docCTASection"),
    createWebsiteAppQubixNode("docFooterSection"),
  ],
  modals: {},
};

export const emptyWebsitePageConfig: PageConfigWithQubixNodes<WebsiteAppQubixNode> = {
  version: "1.0.0",
  blocks: [],
  modals: {},
};
