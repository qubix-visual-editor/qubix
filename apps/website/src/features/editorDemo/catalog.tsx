import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";

import { FooterSection, footerSectionCatalogProps } from "../../sections/Footer";
import { CTASection, ctaSectionCatalogProps } from "../../sections/CTA";
import {
  CanvasShowcaseSection,
  canvasShowcaseSectionCatalogProps,
} from "../../sections/CanvasShowcase";
import { CompareSection, compareSectionCatalogProps } from "../../sections/Compare";
import {
  CompositionShowcaseSection,
  compositionShowcaseSectionCatalogProps,
} from "../../sections/CompositionShowcase";
import {
  DesignSystemShowcaseSection,
  designSystemShowcaseSectionCatalogProps,
} from "../../sections/DesignSystemShowcase";
import { FeaturesSection, featuresSectionCatalogProps } from "../../sections/Features";
import { HeroSection, heroSectionCatalogProps } from "../../sections/Hero";
import { IntegrationsSection, integrationsSectionCatalogProps } from "../../sections/Integrations";
import {
  WorkflowShowcaseSection,
  workflowShowcaseSectionCatalogProps,
} from "../../sections/WorkflowShowcase";

import { createDesignSystemCompositionChildren } from "./designSystemCompositionChildren";
import { createHeroCompositionChildren } from "./heroCompositionChildren";
import { createSectionQubixNodeDefaults } from "./utils/sectionDefaults";

export const websiteQubixNodesCatalog = defineCatalog([
  defineBlock({
    type: "docHeroSection",
    name: "Hero section",
    description: "Landing hero with headline and primary actions",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        HRO
      </span>
    ),
    getLayerName: (block) => String(block.props.headingHighlight || "Hero"),
    component: HeroSection,
    props: heroSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
    slot: {
      titlePrefix: "Canvas",
    },
    defaultChildren: createHeroCompositionChildren,
  }),
  defineBlock({
    type: "docWorkflowShowcaseSection",
    name: "Workflow showcase",
    description: "Catalog, editor, and runtime pipeline",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        WRK
      </span>
    ),
    getLayerName: (block) => String(block.props.title || "Workflow"),
    component: WorkflowShowcaseSection,
    props: workflowShowcaseSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "docFeaturesSection",
    name: "Features",
    description: "Platform feature cards",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        FTS
      </span>
    ),
    getLayerName: (block) => String(block.props.title || "Features"),
    component: FeaturesSection,
    props: featuresSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "docDesignSystemShowcaseSection",
    name: "Design system",
    description: "Live composed UI kit demo (shadcn as example catalog)",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        DS
      </span>
    ),
    getLayerName: (block) => String(block.props.title || "Design system"),
    component: DesignSystemShowcaseSection,
    props: designSystemShowcaseSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
    slot: {
      titlePrefix: "Demo",
    },
    defaultChildren: createDesignSystemCompositionChildren,
  }),
  defineBlock({
    type: "docCanvasShowcaseSection",
    name: "Canvas",
    description: "Editor mock with canvas feature list",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        CAN
      </span>
    ),
    getLayerName: (block) => String(block.props.title || "Canvas"),
    component: CanvasShowcaseSection,
    props: canvasShowcaseSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "docCompositionShowcaseSection",
    name: "Composition",
    description: "Box and Slot nesting demo with Tabs",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        NST
      </span>
    ),
    getLayerName: (block) => String(block.props.title || "Composition"),
    component: CompositionShowcaseSection,
    props: compositionShowcaseSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "docIntegrationsSection",
    name: "Integrations",
    description: "List search adapters demo with npm registry",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        INT
      </span>
    ),
    getLayerName: (block) => String(block.props.title || "Integrations"),
    component: IntegrationsSection,
    props: integrationsSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "docCompareSection",
    name: "Compare",
    description: "Comparison table",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        CMP
      </span>
    ),
    getLayerName: (block) => String(block.props.title || "Compare"),
    component: CompareSection,
    props: compareSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "docCTASection",
    name: "CTA",
    description: "Install + call to action",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        CTA
      </span>
    ),
    getLayerName: (block) => String(block.props.heading || "CTA"),
    component: CTASection,
    props: ctaSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "docFooterSection",
    name: "Footer",
    description: "Footer links and message",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        FOO
      </span>
    ),
    getLayerName: (block) => String(block.props.message || "Footer"),
    component: FooterSection,
    props: footerSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
]);
