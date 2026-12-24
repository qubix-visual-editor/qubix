import { describe, expect, it } from "vitest";

import { type PageConfig } from "@/validation";

import { updatePageSettings } from "./pageSettings";

function createBaseConfig(overrides: Partial<PageConfig> = {}): PageConfig {
  return {
    version: "test",
    blocks: [],
    modals: {},
    pageSettings: {},
    ...overrides,
  };
}

describe("updatePageSettings", () => {
  it("merges top-level seo fields without dropping existing values", () => {
    const config = createBaseConfig({
      pageSettings: {
        seo: {
          title: "Old title",
          description: "Old description",
        },
      },
    });

    const result = updatePageSettings(config, {
      seo: { title: "New title" },
    });

    expect(result.pageSettings?.seo).toEqual({
      title: "New title",
      description: "Old description",
    });
  });

  it("deep-merges nested og and twitter objects", () => {
    const config = createBaseConfig({
      pageSettings: {
        seo: {
          title: "Page title",
          og: {
            title: "OG title",
            description: "OG description",
            image: "https://example.com/og.png",
          },
          twitter: {
            card: "summary",
            title: "Twitter title",
          },
        },
      },
    });

    const result = updatePageSettings(config, {
      seo: {
        og: { title: "Updated OG title" },
        twitter: { description: "Twitter description" },
      },
    });

    expect(result.pageSettings?.seo).toEqual({
      title: "Page title",
      og: {
        title: "Updated OG title",
        description: "OG description",
        image: "https://example.com/og.png",
      },
      twitter: {
        card: "summary",
        title: "Twitter title",
        description: "Twitter description",
      },
    });
  });

  it("preserves layout when updating seo", () => {
    const config = createBaseConfig({
      pageSettings: {
        layout: { alignment: ["center"] },
        seo: { title: "Title" },
      },
    });

    const result = updatePageSettings(config, {
      seo: { description: "Description" },
    });

    expect(result.pageSettings?.layout).toEqual({ alignment: ["center"] });
    expect(result.pageSettings?.seo).toEqual({
      title: "Title",
      description: "Description",
    });
  });

  it("removes layout keys when patch value is undefined", () => {
    const config = createBaseConfig({
      pageSettings: {
        layout: {
          maxWidth: [960],
          paddingTop: ["16"],
        },
      },
    });

    const result = updatePageSettings(config, {
      layout: { maxWidth: undefined },
    });

    expect(result.pageSettings?.layout).toEqual({ paddingTop: ["16"] });
  });
});
