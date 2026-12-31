import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";

import { ArchitectureSection } from "../../sections/landing/ArchitectureSection";
import { FeatureSection } from "../../sections/landing/FeatureSection";
import {
  architectureFields,
  featureFields,
  footerFields,
  introFields,
  invitationFields,
  pricingFields,
} from "../../sections/landing/fields";
import { FooterSection } from "../../sections/landing/FooterSection";
import { IntroSection } from "../../sections/landing/IntroSection";
import { InvitationSection } from "../../sections/landing/InvitationSection";
import { PricingSection } from "../../sections/landing/PricingSection";

import { createSectionQubixNodeDefaults } from "./utils/sectionDefaults";

export const landingCatalog = defineCatalog([
  defineBlock({
    type: "landingIntro",
    name: "Introduction",
    description: "Headline, navigation and inline editing video",
    layerIcon: <span aria-hidden>◈</span>,
    getLayerName: (block) => String(block.props.heading || "Introduction"),
    component: IntroSection,
    props: introFields,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "landingFeature",
    name: "Feature demo",
    description: "Feature card with a looping video",
    layerIcon: <span aria-hidden>◈</span>,
    getLayerName: (block) => String(block.props.heading || "Feature demo"),
    component: FeatureSection,
    props: featureFields,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "landingArchitecture",
    name: "Architecture",
    description: "How the React page and headless editor core work together",
    layerIcon: <span aria-hidden>{"</>"}</span>,
    getLayerName: (block) => String(block.props.heading || "Architecture"),
    component: ArchitectureSection,
    props: architectureFields,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "landingPricing",
    name: "Pricing",
    description: "Compare self-hosted and hosted collaboration plans",
    layerIcon: <span aria-hidden>◈</span>,
    getLayerName: (block) => String(block.props.heading || "Pricing"),
    component: PricingSection,
    props: pricingFields,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "landingInvitation",
    name: "Try Qubix",
    description: "Invite visitors to edit this page",
    layerIcon: <span aria-hidden>◈</span>,
    getLayerName: (block) => String(block.props.heading || "Try Qubix"),
    component: InvitationSection,
    props: invitationFields,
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
    props: footerFields,
    createQubixNode: createSectionQubixNodeDefaults,
  }),
]);
