import { defineQubixNodes } from "@qubix-editor/editor/runtime";
import type { QubixNode } from "@qubix-editor/editor/validation";
import { LayoutGrid, LayoutTemplate, MousePointerClick, PanelBottom, PanelTop } from "lucide-react";

import { FeatureGridSection } from "./blocks/FeatureGridSection/FeatureGridSection";
import { featureGridSectionCatalogProps } from "./blocks/FeatureGridSection/FeatureGridSection.config";
import { HeroSection } from "./blocks/HeroSection/HeroSection";
import { heroSectionCatalogProps } from "./blocks/HeroSection/HeroSection.config";
import { PricingSection } from "./blocks/PricingSection/PricingSection";
import { pricingSectionCatalogProps } from "./blocks/PricingSection/PricingSection.config";
import { PrimaryButton } from "./blocks/PrimaryButton/PrimaryButton";
import { primaryButtonCatalogProps } from "./blocks/PrimaryButton/PrimaryButton.config";
import { SplitFeatureSection } from "./blocks/SplitFeatureSection/SplitFeatureSection";
import { splitFeatureSectionCatalogProps } from "./blocks/SplitFeatureSection/SplitFeatureSection.config";
import { asCatalogComponent } from "./utils";
import { createSectionQubixNodeDefaults } from "./utils/sectionDefaults";
import type { CustomQubixNode } from "./types";

const customQubixNodesDefinitions = {
  docHeroSection: {
    name: "Hero section",
    description: "Landing hero with nav, headline, CTAs and illustration",
    layerIcon: <LayoutTemplate aria-hidden strokeWidth={2} />,
    getLayerName: (block: QubixNode) =>
      String(
        (block as Extract<CustomQubixNode, { type: "docHeroSection" }>).props.heading || "Hero",
      ),
    component: asCatalogComponent(HeroSection),
    props: heroSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  },
  docFeatureGridSection: {
    name: "Feature grid",
    description: "Three-column icon cards for how-it-works sections",
    layerIcon: <LayoutGrid aria-hidden strokeWidth={2} />,
    getLayerName: () => "Feature grid",
    component: asCatalogComponent(FeatureGridSection),
    props: featureGridSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  },
  docSplitFeatureSection: {
    name: "Promo banner",
    description: "Promotional section with headline and full-width banner",
    layerIcon: <PanelTop aria-hidden strokeWidth={2} />,
    getLayerName: (block: QubixNode) =>
      String(
        (block as Extract<CustomQubixNode, { type: "docSplitFeatureSection" }>).props.heading ||
          "Split feature",
      ),
    component: asCatalogComponent(SplitFeatureSection),
    props: splitFeatureSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  },
  docPricingSection: {
    name: "Footer",
    description: "Dark footer with illustration and brand message",
    layerIcon: <PanelBottom aria-hidden strokeWidth={2} />,
    getLayerName: () => "Footer",
    component: asCatalogComponent(PricingSection),
    props: pricingSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  },
  docPrimaryButton: {
    name: "Button (custom)",
    description: "Example custom block merged with core box and text blocks",
    layerIcon: <MousePointerClick aria-hidden strokeWidth={2} />,
    getLayerName: (block: QubixNode) =>
      String(
        (block as Extract<CustomQubixNode, { type: "docPrimaryButton" }>).props.label || "Button",
      ),
    component: asCatalogComponent(PrimaryButton),
    props: primaryButtonCatalogProps,
  },
} as const;

export const customQubixNodesCatalog = defineQubixNodes(customQubixNodesDefinitions);
