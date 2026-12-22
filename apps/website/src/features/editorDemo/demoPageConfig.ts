import type { PageConfigWithQubixNodes } from "@qubix-editor/editor/validation";

import type { WebsiteAppQubixNode } from "./types";
import { qubix } from "./websiteRuntime";

const createWebsiteAppQubixNode = qubix.createBlock;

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
