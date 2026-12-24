import { describe, expect, it } from "vitest";

import {
  isValidNodeType,
  isValidPascalCase,
  isValidPropName,
  toCamelCase,
  toDisplayName,
  toLayerAbbrev,
  toNodeType,
  toPascalCase,
} from "../utils/naming.js";

describe("naming utils", () => {
  it("normalizes block and node names", () => {
    expect(toPascalCase("feature-grid")).toBe("FeatureGrid");
    expect(toPascalCase("feature_grid_section")).toBe("FeatureGridSection");
    expect(toPascalCase("FeatureGridSection")).toBe("FeatureGridSection");
    expect(toCamelCase("FeatureGridSection")).toBe("featureGridSection");
    expect(toNodeType("FeatureGridSection")).toBe("docFeatureGridSection");
  });

  it("creates display names and layer abbreviations", () => {
    expect(toDisplayName("FeatureGridSection")).toBe("Feature grid section");
    expect(toLayerAbbrev("FeatureGridSection")).toBe("FGS");
    expect(toLayerAbbrev("HeroSection")).toBe("HER");
  });

  it("validates naming conventions", () => {
    expect(isValidPascalCase("FeatureGridSection")).toBe(true);
    expect(isValidPascalCase("featureGrid")).toBe(false);
    expect(isValidPropName("heading")).toBe(true);
    expect(isValidPropName("Heading")).toBe(false);
    expect(isValidNodeType("docFeatureGridSection")).toBe(true);
    expect(isValidNodeType("DocFeature")).toBe(false);
  });
});
