import { createQubixNodeFactory } from "@qubix-editor/editor/runtime";
import type { PageConfigWithQubixNodes } from "@qubix-editor/editor/validation";

import { appQubixNodesCatalog } from "./catalog";
import type { AppQubixNode } from "./catalog";

const createAppQubixNode = createQubixNodeFactory<AppQubixNode>(appQubixNodesCatalog);

export const QUOTE_MODAL_ID = "quote-modal";

export const demoPageConfig: PageConfigWithQubixNodes<AppQubixNode> = {
  version: "1.0.0",
  blocks: [
    createAppQubixNode("docHeroSection", {
      props: {
        secondaryButtonHref: { href: `modal://${QUOTE_MODAL_ID}` },
      },
    }),
    createAppQubixNode("docFeatureGridSection"),
    createAppQubixNode("docSplitFeatureSection"),
    createAppQubixNode("docPricingSection"),
  ],
  modals: {
    [QUOTE_MODAL_ID]: {
      title: "Get a quote",
      width: 600,
      blocks: [
        createAppQubixNode("text", {
          props: {
            text: "Tell us what you need",
            variant: ["heading"],
          },
        }),
        createAppQubixNode("text", {
          props: {
            text: "Share a few details and we will send plan options that match your cover, budget, and family.",
            variant: ["body"],
          },
        }),
        createAppQubixNode("docPrimaryButton", {
          props: {
            label: "Request a call",
            href: { href: "#" },
          },
        }),
      ],
    },
  },
};
