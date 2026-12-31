import type { PageConfigWithQubixNodes } from "@qubix-editor/editor/validation";

import { featureNames, features, type FeatureName } from "../../sections/landing/features";

import type { WebsiteAppQubixNode } from "./types";
import { qubix } from "./websiteRuntime";

export type WebsitePage = PageConfigWithQubixNodes<WebsiteAppQubixNode>;

function createFeatureBlock(film: FeatureName) {
  const { heading, description } = features[film];

  return {
    ...qubix.createBlock("landingFeature", { props: { film, heading, description } }),
    id: features[film].anchor,
  };
}

// Seed IDs must match between the generated HTML and the hydrated editor.
export const websiteDemoPageConfig: WebsitePage = {
  version: "1.0.0",
  blocks: [
    { ...qubix.createBlock("landingIntro"), id: "home" },
    ...featureNames.map(createFeatureBlock),
    { ...qubix.createBlock("landingArchitecture"), id: "architecture" },
    { ...qubix.createBlock("landingPricing"), id: "pricing" },
    { ...qubix.createBlock("landingInvitation"), id: "try" },
    { ...qubix.createBlock("docFooterSection"), id: "footer" },
  ],
  modals: {},
};
