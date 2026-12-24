import type { CoreQubixNode } from "@qubix-editor/editor/catalog";
import type { QubixNode } from "@qubix-editor/editor/validation";

import type { TabsProps } from "../../blocks/Tabs";
import type { ShadcnDemoQubixNode } from "../../blocks/shadcn";
import type { CTASectionProps } from "../../sections/CTA";
import type { CanvasShowcaseSectionProps } from "../../sections/CanvasShowcase";
import type { CompareSectionProps } from "../../sections/Compare";
import type { CompositionShowcaseSectionProps } from "../../sections/CompositionShowcase";
import type { DesignSystemShowcaseSectionProps } from "../../sections/DesignSystemShowcase";
import type { FeaturesSectionProps } from "../../sections/Features";
import type { FooterSectionProps } from "../../sections/Footer";
import type { HeroSectionProps } from "../../sections/Hero";
import type { IntegrationsSectionProps } from "../../sections/Integrations";
import type { WorkflowShowcaseSectionProps } from "../../sections/WorkflowShowcase";

export type WebsiteQubixNodeType =
  | "docHeroSection"
  | "docWorkflowShowcaseSection"
  | "docFeaturesSection"
  | "docDesignSystemShowcaseSection"
  | "docCanvasShowcaseSection"
  | "docCompositionShowcaseSection"
  | "docIntegrationsSection"
  | "docCompareSection"
  | "docCTASection"
  | "docFooterSection";

export type WebsiteQubixNode =
  | QubixNode<"docHeroSection", HeroSectionProps>
  | QubixNode<"docWorkflowShowcaseSection", WorkflowShowcaseSectionProps>
  | QubixNode<"docFeaturesSection", FeaturesSectionProps>
  | QubixNode<"docDesignSystemShowcaseSection", DesignSystemShowcaseSectionProps>
  | QubixNode<"docCanvasShowcaseSection", CanvasShowcaseSectionProps>
  | QubixNode<"docCompositionShowcaseSection", CompositionShowcaseSectionProps>
  | QubixNode<"docIntegrationsSection", IntegrationsSectionProps>
  | QubixNode<"docCompareSection", CompareSectionProps>
  | QubixNode<"docCTASection", CTASectionProps>
  | QubixNode<"docFooterSection", FooterSectionProps>;

export type DemoBasicQubixNode = CoreQubixNode | QubixNode<"tabs", TabsProps>;

export type WebsiteAppQubixNode = DemoBasicQubixNode | WebsiteQubixNode | ShadcnDemoQubixNode;
