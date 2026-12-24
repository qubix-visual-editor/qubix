import { defineQubixNodes } from "@qubix-editor/editor/runtime";
import type { QubixNode } from "@qubix-editor/editor/validation";

import type { WebsiteQubixNode } from "./types";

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
import { asCatalogComponent } from "./utils/asCatalogComponent";

const websiteQubixNodesDefinitions = {
  docHeroSection: {
    name: "Hero section",
    description: "Landing hero with headline and primary actions",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        HRO
      </span>
    ),
    getLayerName: (block: QubixNode) =>
      String(
        (block as Extract<WebsiteQubixNode, { type: "docHeroSection" }>).props.headingHighlight ||
          "Hero",
      ),
    component: asCatalogComponent(HeroSection),
    props: heroSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
    slot: {
      titlePrefix: "Canvas",
    },
    defaultChildren: createHeroCompositionChildren,
  },

  docWorkflowShowcaseSection: {
    name: "Workflow showcase",
    description: "Catalog, editor, and runtime pipeline",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        WRK
      </span>
    ),
    getLayerName: (block: QubixNode) =>
      String(
        (block as Extract<WebsiteQubixNode, { type: "docWorkflowShowcaseSection" }>).props.title ||
          "Workflow",
      ),
    component: asCatalogComponent(WorkflowShowcaseSection),
    props: workflowShowcaseSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  },

  docFeaturesSection: {
    name: "Features",
    description: "Platform feature cards",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        FTS
      </span>
    ),
    getLayerName: (block: QubixNode) =>
      String(
        (block as Extract<WebsiteQubixNode, { type: "docFeaturesSection" }>).props.title ||
          "Features",
      ),
    component: asCatalogComponent(FeaturesSection),
    props: featuresSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  },

  docDesignSystemShowcaseSection: {
    name: "Design system",
    description: "Live composed UI kit demo (shadcn as example catalog)",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        DS
      </span>
    ),
    getLayerName: (block: QubixNode) =>
      String(
        (block as Extract<WebsiteQubixNode, { type: "docDesignSystemShowcaseSection" }>).props
          .title || "Design system",
      ),
    component: asCatalogComponent(DesignSystemShowcaseSection),
    props: designSystemShowcaseSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
    slot: {
      titlePrefix: "Demo",
    },
    defaultChildren: createDesignSystemCompositionChildren,
  },

  docCanvasShowcaseSection: {
    name: "Canvas",
    description: "Editor mock with canvas feature list",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        CAN
      </span>
    ),
    getLayerName: (block: QubixNode) =>
      String(
        (block as Extract<WebsiteQubixNode, { type: "docCanvasShowcaseSection" }>).props.title ||
          "Canvas",
      ),
    component: asCatalogComponent(CanvasShowcaseSection),
    props: canvasShowcaseSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  },

  docCompositionShowcaseSection: {
    name: "Composition",
    description: "Box and Slot nesting demo with Tabs",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        NST
      </span>
    ),
    getLayerName: (block: QubixNode) =>
      String(
        (block as Extract<WebsiteQubixNode, { type: "docCompositionShowcaseSection" }>).props
          .title || "Composition",
      ),
    component: asCatalogComponent(CompositionShowcaseSection),
    props: compositionShowcaseSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  },

  docIntegrationsSection: {
    name: "Integrations",
    description: "List search adapters demo with npm registry",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        INT
      </span>
    ),
    getLayerName: (block: QubixNode) =>
      String(
        (block as Extract<WebsiteQubixNode, { type: "docIntegrationsSection" }>).props.title ||
          "Integrations",
      ),
    component: asCatalogComponent(IntegrationsSection),
    props: integrationsSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  },

  docCompareSection: {
    name: "Compare",
    description: "Comparison table",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        CMP
      </span>
    ),
    getLayerName: (block: QubixNode) =>
      String(
        (block as Extract<WebsiteQubixNode, { type: "docCompareSection" }>).props.title ||
          "Compare",
      ),
    component: asCatalogComponent(CompareSection),
    props: compareSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  },

  docCTASection: {
    name: "CTA",
    description: "Install + call to action",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        CTA
      </span>
    ),
    getLayerName: (block: QubixNode) =>
      String(
        (block as Extract<WebsiteQubixNode, { type: "docCTASection" }>).props.heading || "CTA",
      ),
    component: asCatalogComponent(CTASection),
    props: ctaSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  },

  docFooterSection: {
    name: "Footer",
    description: "Footer links and message",
    layerIcon: (
      <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
        FOO
      </span>
    ),
    getLayerName: (block: QubixNode) =>
      String(
        (block as Extract<WebsiteQubixNode, { type: "docFooterSection" }>).props.message ||
          "Footer",
      ),
    component: asCatalogComponent(FooterSection),
    props: footerSectionCatalogProps,
    createQubixNode: createSectionQubixNodeDefaults,
  },
} as const;

export const websiteQubixNodesCatalog = defineQubixNodes(websiteQubixNodesDefinitions);
