import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";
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
import { createSectionQubixNodeDefaults } from "./utils/sectionDefaults";

export const customQubixNodesCatalog = defineCatalog([
  defineBlock({
    type: "docHeroSection",
    name: "Hero section",
    description: "Landing hero with nav, headline, CTAs and illustration",
    layerIcon: <LayoutTemplate aria-hidden strokeWidth={2} />,
    getLayerName: (block) => String(block.props.heading || "Hero"),
    component: HeroSection,
    props: heroSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "docFeatureGridSection",
    name: "Feature grid",
    description: "Three-column icon cards for how-it-works sections",
    layerIcon: <LayoutGrid aria-hidden strokeWidth={2} />,
    getLayerName: () => "Feature grid",
    component: FeatureGridSection,
    props: featureGridSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "docSplitFeatureSection",
    name: "Promo banner",
    description: "Promotional section with headline and full-width banner",
    layerIcon: <PanelTop aria-hidden strokeWidth={2} />,
    getLayerName: (block) => String(block.props.heading || "Split feature"),
    component: SplitFeatureSection,
    props: splitFeatureSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "docPricingSection",
    name: "Footer",
    description: "Dark footer with illustration and brand message",
    layerIcon: <PanelBottom aria-hidden strokeWidth={2} />,
    getLayerName: () => "Footer",
    component: PricingSection,
    props: pricingSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "docPrimaryButton",
    name: "Button (custom)",
    description: "Example custom block merged with core box and text blocks",
    layerIcon: <MousePointerClick aria-hidden strokeWidth={2} />,
    getLayerName: (block) => String(block.props.label || "Button"),
    component: PrimaryButton,
    props: primaryButtonCatalogProps,
  }),
]);
