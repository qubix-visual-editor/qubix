import path from "node:path";

import { describe, expect, it } from "vitest";

import { generateBlock, toRegistrationImportBase } from "../generate.js";
import { createDefaultFields } from "../utils/fields.js";

const defaultOptions = {
  blockName: "TestBlock",
  nodeType: "docTestBlock",
  outputDir: path.resolve("./src/blocks"),
  fields: createDefaultFields(),
} as const;

describe("generateBlock", () => {
  it("generates scss block files", () => {
    const result = generateBlock({
      ...defaultOptions,
      style: "scss",
    });

    expect(result.files.map((file) => path.basename(file.relativePath))).toEqual([
      "TestBlock.config.ts",
      "TestBlock.tsx",
      "TestBlock.module.scss",
    ]);

    expect(result.files[0]?.content).toMatchSnapshot("scss-config");
    expect(result.files[1]?.content).toMatchSnapshot("scss-component");
    expect(result.files[2]?.content).toMatchSnapshot("scss-styles");
    expect(result.registrationSnippet).toMatchSnapshot("scss-registration");
  });

  it("generates css block files", () => {
    const result = generateBlock({
      ...defaultOptions,
      style: "css",
    });

    expect(result.files.map((file) => path.basename(file.relativePath))).toEqual([
      "TestBlock.config.ts",
      "TestBlock.tsx",
      "TestBlock.module.css",
    ]);

    expect(result.files[0]?.content).toMatchSnapshot("css-config");
    expect(result.files[1]?.content).toMatchSnapshot("css-component");
    expect(result.files[2]?.content).toMatchSnapshot("css-styles");
    expect(result.registrationSnippet).toMatchSnapshot("css-registration");
  });

  it("generates tailwind block files without a style module", () => {
    const result = generateBlock({
      ...defaultOptions,
      style: "tailwind",
    });

    expect(result.files.map((file) => path.basename(file.relativePath))).toEqual([
      "TestBlock.config.ts",
      "TestBlock.tsx",
    ]);

    expect(result.files[0]?.content).toMatchSnapshot("tailwind-config");
    expect(result.files[1]?.content).toMatchSnapshot("tailwind-component");
    expect(result.registrationSnippet).toMatchSnapshot("tailwind-registration");
  });
});

describe("naming helpers via registration snippet", () => {
  it("uses readable display names and layer abbreviations", () => {
    const result = generateBlock({
      blockName: "FeatureGridSection",
      nodeType: "docFeatureGridSection",
      style: "scss",
      outputDir: path.resolve("./src/blocks"),
      fields: createDefaultFields(),
    });

    expect(result.registrationSnippet).toContain('name: "Feature grid section"');
    expect(result.registrationSnippet).toContain("FGS");
    expect(result.registrationSnippet).toContain(
      'from "./src/blocks/FeatureGridSection/FeatureGridSection"',
    );
  });
});

describe("toRegistrationImportBase", () => {
  it("keeps import paths relative to cwd and respects custom output dirs", () => {
    expect(toRegistrationImportBase(path.resolve("./src/blocks"), "MySection")).toBe(
      "./src/blocks/MySection/MySection",
    );
    expect(toRegistrationImportBase(path.resolve("./features/blocks"), "Hero")).toBe(
      "./features/blocks/Hero/Hero",
    );
  });
});
