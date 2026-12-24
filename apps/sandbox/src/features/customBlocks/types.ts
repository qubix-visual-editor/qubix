import type { QubixNode } from "@qubix-editor/editor/validation";

import type { FeatureGridSectionProps } from "./blocks/FeatureGridSection/FeatureGridSection.config";
import type { HeroSectionProps } from "./blocks/HeroSection/HeroSection.config";
import type { PricingSectionProps } from "./blocks/PricingSection/PricingSection.config";
import type { PrimaryButtonProps } from "./blocks/PrimaryButton/PrimaryButton.config";
import type { SplitFeatureSectionProps } from "./blocks/SplitFeatureSection/SplitFeatureSection.config";

export type CustomQubixNodeType =
  | "docHeroSection"
  | "docFeatureGridSection"
  | "docSplitFeatureSection"
  | "docPricingSection"
  | "docPrimaryButton";

export type CustomQubixNode =
  | QubixNode<"docHeroSection", HeroSectionProps>
  | QubixNode<"docFeatureGridSection", FeatureGridSectionProps>
  | QubixNode<"docSplitFeatureSection", SplitFeatureSectionProps>
  | QubixNode<"docPricingSection", PricingSectionProps>
  | QubixNode<"docPrimaryButton", PrimaryButtonProps>;
