import React from "react";
import { describe, expect, it } from "vitest";

import { field } from "../schema/editorFields";

import {
  defineBlock,
  defineCatalog,
  createQubixNodeFactory,
  createQubixNodeSchemaFromCatalog,
  mergeQubixNodeCatalogs,
  withCatalogComponents,
} from "./blockCatalog";

describe("defineCatalog", () => {
  it("infers component, layer and factory props for each block", () => {
    const button = defineBlock({
      type: "primaryButton",
      name: "Button",
      props: { label: field.text({ label: "Label", default: "Start" }) },
      component: ({ label }) => label.toUpperCase(),
      getLayerName: ({ props }) => props.label.toUpperCase(),
    });
    const hero = defineBlock({
      type: "hero",
      name: "Hero",
      props: { heading: field.text({ label: "Heading", default: "Hello" }) },
      component: () => null,
    });
    const catalog = defineCatalog([button, hero]);
    const create = createQubixNodeFactory(catalog);
    const node = create("primaryButton", {
      props: { label: "Go" },
      layout: { alignment: ["center"] },
    });
    expect(button.editor.getLayerName?.(node)).toBe("GO");
    expect(node.layout).toEqual({ alignment: ["center"] });
    expect(() => defineCatalog([button, button])).toThrow("Duplicate block type");
    // @ts-expect-error The heading belongs to hero.
    create("primaryButton", { props: { heading: "Wrong" } });
    // @ts-expect-error The label must be a string.
    create("primaryButton", { props: { label: 123 } });
    // @ts-expect-error Positional props are no longer supported.
    create("primaryButton", { label: "Go" });
  });

  it("creates catalog items with schema/default/editor metadata", () => {
    const catalog = defineCatalog([
      defineBlock({
        type: "hero",
        name: "Hero",
        description: "Hero block",
        component: () => null,
        props: {
          title: field.text({ label: "Title", default: "Default title" }),
        },
      }),
      defineBlock({
        type: "button",
        name: "Button",
        description: "Button block",
        component: () => null,
        props: {
          text: field.text({ label: "Text", default: "Click me" }),
          fullWidth: field.boolean({ label: "Full width", default: false, responsive: false }),
        },
      }),
    ]);

    expect(catalog).toHaveLength(2);
    expect(catalog[0]?.editor.name).toBe("Hero");
    expect(catalog[1]?.defaultProps).toMatchObject({
      text: "Click me",
      fullWidth: false,
    });
  });

  it("creates typed blocks via createQubixNodeFactory", () => {
    const catalog = defineCatalog([
      defineBlock({
        type: "hero",
        name: "Hero",
        component: () => null,
        props: {
          title: field.text({ label: "Title", default: "Default title" }),
        },
      }),
      defineBlock({
        type: "button",
        name: "Button",
        component: () => null,
        props: {
          text: field.text({ label: "Text", default: "Click me" }),
        },
      }),
    ]);

    const createQubixNode = createQubixNodeFactory(catalog);
    const block = createQubixNode("hero", { props: { title: "Custom title" } });

    expect(block.type).toBe("hero");
    expect((block.props as Record<string, unknown>).title).toBe("Custom title");
  });

  it("creates a discriminated union schema from catalog", () => {
    const catalog = defineCatalog([
      defineBlock({
        type: "hero",
        name: "Hero",
        component: () => null,
        props: {
          title: field.text({ label: "Title", default: "Default title" }),
        },
      }),
      defineBlock({
        type: "button",
        name: "Button",
        component: () => null,
        props: {
          text: field.text({ label: "Text", default: "Click me" }),
        },
      }),
    ]);

    const schema = createQubixNodeSchemaFromCatalog(catalog);
    const result = schema.safeParse({
      id: "block-1",
      type: "hero",
      props: { title: "Hello" },
      layout: {},
    });

    expect(result.success).toBe(true);
  });

  it("creates a flex child when slot metadata is set and defaultChildren is omitted", () => {
    const catalog = defineCatalog([
      defineBlock({
        type: "box",
        name: "Box",
        component: () => null,
        props: {},
      }),
      defineBlock({
        type: "carousel",
        name: "Carousel",
        component: () => null,
        props: {},
        slot: {
          titlePrefix: "Slide",
        },
      }),
    ]);

    const createQubixNode = createQubixNodeFactory(catalog);
    const block = createQubixNode("carousel");

    expect(block.type).toBe("carousel");
    expect(block.children).toHaveLength(1);
    expect(block.children?.[0]?.type).toBe("box");
  });

  it("explicit defaultChildren overrides slot auto child", () => {
    const catalog = defineCatalog([
      defineBlock({
        type: "box",
        name: "Box",
        component: () => null,
        props: {},
      }),
      defineBlock({
        type: "carousel",
        name: "Carousel",
        component: () => null,
        props: {},
        slot: {
          titlePrefix: "Slide",
        },
        defaultChildren: (createQubixNode) => [createQubixNode("box"), createQubixNode("box")],
      }),
    ]);

    const createQubixNode = createQubixNodeFactory(catalog);
    const block = createQubixNode("carousel");

    expect(block.children).toHaveLength(2);
    expect(block.children?.every((child) => child.type === "box")).toBe(true);
  });

  it("block without slot and defaultChildren has no children", () => {
    const catalog = defineCatalog([
      defineBlock({
        type: "hero",
        name: "Hero",
        component: () => null,
        props: {
          title: field.text({ label: "Title", default: "Default title" }),
        },
      }),
    ]);

    const createQubixNode = createQubixNodeFactory(catalog);
    const block = createQubixNode("hero");

    expect(block.children).toBeUndefined();
  });

  it("uses defaultChildren when createQubixNode is not provided", () => {
    const catalog = defineCatalog([
      defineBlock({
        type: "box",
        name: "Box",
        component: () => null,
        props: {},
      }),
      defineBlock({
        type: "carousel",
        name: "Carousel",
        component: () => null,
        props: {},
        defaultChildren: (createQubixNode) => [createQubixNode("box")],
      }),
    ]);

    const createQubixNode = createQubixNodeFactory(catalog);
    const block = createQubixNode("carousel");

    expect(block.type).toBe("carousel");
    expect(block.children).toHaveLength(1);
    expect(block.children?.[0]?.type).toBe("box");
  });

  it("explicit children override defaultChildren", () => {
    const catalog = defineCatalog([
      defineBlock({
        type: "box",
        name: "Box",
        component: () => null,
        props: {},
      }),
      defineBlock({
        type: "carousel",
        name: "Carousel",
        component: () => null,
        props: {},
        defaultChildren: (createQubixNode) => [createQubixNode("box")],
      }),
    ]);

    const createQubixNode = createQubixNodeFactory(catalog);
    const customChild = createQubixNode("box", { children: [] });
    const block = createQubixNode("carousel", { children: [customChild] });

    expect(block.children).toHaveLength(1);
    expect(block.children?.[0]).toBe(customChild);
  });

  it("custom createQubixNode children are not replaced by defaultChildren", () => {
    const catalog = defineCatalog([
      defineBlock({
        type: "box",
        name: "Box",
        component: () => null,
        props: {},
      }),
      defineBlock({
        type: "carousel",
        name: "Carousel",
        component: () => null,
        props: {},
        defaultChildren: (createQubixNode) => [createQubixNode("box")],
        createQubixNode: () => ({
          id: "carousel-default",
          type: "carousel",
          props: {},
          layout: {},
          children: [
            {
              id: "box-child",
              type: "box",
              props: {},
              layout: {},
            },
          ],
        }),
      }),
    ]);

    const createQubixNode = createQubixNodeFactory(catalog);
    const block = createQubixNode("carousel");

    expect(block.children).toHaveLength(1);
    expect(block.children?.[0]?.id).toBe("box-child");
  });

  it("does not recurse when custom createQubixNode calls factory for same type", () => {
    const catalog = defineCatalog([
      defineBlock({
        type: "box",
        name: "Box",
        component: () => null,
        props: {},
      }),
      defineBlock({
        type: "carousel",
        name: "Carousel",
        component: () => null,
        props: {},
      }),
    ]);

    const createQubixNode = createQubixNodeFactory(catalog);
    const carouselItem = catalog.find((item) => item.type === "carousel");

    if (!carouselItem) {
      throw new Error("Carousel item not found");
    }

    carouselItem.createQubixNode = () =>
      createQubixNode("carousel", { children: [createQubixNode("box")] });

    const block = createQubixNode("carousel");

    expect(block.type).toBe("carousel");
    expect(block.children).toHaveLength(1);
    expect(block.children?.[0]?.type).toBe("box");
  });

  it("merges multiple catalogs preserving item order", () => {
    const firstCatalog = defineCatalog([
      defineBlock({
        type: "hero",
        name: "Hero",
        component: () => null,
        props: {
          title: field.text({ label: "Title", default: "Default title" }),
        },
      }),
      defineBlock({
        type: "button",
        name: "Button",
        component: () => null,
        props: {
          text: field.text({ label: "Text", default: "Click me" }),
        },
      }),
    ]);
    const secondCatalog = defineCatalog([
      defineBlock({
        type: "banner",
        name: "Banner",
        component: () => null,
        props: {
          url: field.text({ label: "URL", default: "" }),
        },
      }),
    ]);

    const mergedCatalog = mergeQubixNodeCatalogs(firstCatalog, secondCatalog);

    expect(mergedCatalog.map((item) => item.type)).toEqual(["hero", "button", "banner"]);
  });

  it("deduplicates block types on merge with last catalog winning", () => {
    const coreCatalog = defineCatalog([
      defineBlock({
        type: "text",
        name: "Text",
        component: () => null,
        props: {
          text: field.text({ label: "Text", default: "Core text" }),
        },
      }),
      defineBlock({
        type: "image",
        name: "Image",
        component: () => null,
        props: {
          url: field.text({ label: "URL", default: "" }),
        },
      }),
    ]);
    const overrideCatalog = defineCatalog([
      defineBlock({
        type: "banner",
        name: "Banner",
        component: () => null,
        props: {
          title: field.text({ label: "Title", default: "Banner" }),
        },
      }),
      defineBlock({
        type: "text",
        name: "Text (custom)",
        component: () => null,
        props: {
          text: field.text({ label: "Text", default: "Custom text" }),
          variant: field.select({
            label: "Variant",
            options: ["heading", "body"] as const,
            default: ["body"],
          }),
        },
      }),
    ]);

    const mergedCatalog = mergeQubixNodeCatalogs(coreCatalog, overrideCatalog);
    const textItem = mergedCatalog.find((item) => item.type === "text");

    expect(mergedCatalog.map((item) => item.type)).toEqual(["image", "banner", "text"]);
    expect(textItem?.editor.name).toBe("Text (custom)");
    expect(textItem?.defaultProps).toMatchObject({ text: "Custom text", variant: ["body"] });
    expect(mergedCatalog.filter((item) => item.type === "text")).toHaveLength(1);
  });
});

describe("withCatalogComponents", () => {
  it("replaces catalog components for all catalog types", () => {
    const originalComponent = () => null;
    const replacementComponent = (() => null) as (props: {
      title: string;
      layout: Record<string, unknown>;
    }) => null;
    const catalog = defineCatalog([
      defineBlock({
        type: "hero",
        name: "Hero",
        component: originalComponent,
        props: {
          title: field.text({ label: "Title", default: "Default title" }),
        },
      }),
      defineBlock({
        type: "button",
        name: "Button",
        component: originalComponent,
        props: {
          text: field.text({ label: "Text", default: "Click me" }),
        },
      }),
    ]);

    const nextCatalog = withCatalogComponents(catalog, {
      hero: replacementComponent,
      button: originalComponent,
    });

    expect(nextCatalog).toHaveLength(2);
    expect(nextCatalog[0]?.component).toBe(replacementComponent);
    expect(nextCatalog[1]?.component).toBe(originalComponent);
  });

  it("merges editor metadata overrides without changing name or description", () => {
    const heroComponent = () => null;
    const catalog = defineCatalog([
      defineBlock({
        type: "hero",
        name: "Hero",
        description: "Hero block",
        component: heroComponent,
        props: {
          title: field.text({ label: "Title", default: "Default title" }),
        },
      }),
    ]);

    const customGetLayerName = () => "Custom layer";
    const customLayerIcon = React.createElement("span", { "data-testid": "custom-icon" });
    const nextCatalog = withCatalogComponents(
      catalog,
      { hero: heroComponent },
      {
        hero: {
          layerIcon: customLayerIcon,
          getLayerName: customGetLayerName,
        },
      },
    );

    const heroItem = nextCatalog[0];

    expect(heroItem?.editor.name).toBe("Hero");
    expect(heroItem?.editor.description).toBe("Hero block");
    expect(heroItem?.editor.layerIcon).toBe(customLayerIcon);
    expect(heroItem?.editor.getLayerName).toBe(customGetLayerName);
  });

  it("rebuilds schema and defaultProps when props override is provided", () => {
    const textComponent = () => null;
    const catalog = defineCatalog([
      defineBlock({
        type: "text",
        name: "Text",
        component: textComponent,
        props: {
          text: field.text({ label: "Text", default: "Core text" }),
        },
      }),
    ]);

    const nextCatalog = withCatalogComponents(
      catalog,
      { text: textComponent },
      {
        text: {
          props: {
            text: field.text({ label: "Text", default: "Custom text" }),
            variant: field.select({
              label: "Variant",
              options: ["heading", "body"] as const,
              default: ["body"],
            }),
          },
        },
      },
    );

    const textItem = nextCatalog.find((item) => item.type === "text");

    expect(textItem?.defaultProps).toMatchObject({ text: "Custom text", variant: ["body"] });
    expect(textItem?.schema.shape).toHaveProperty("variant");
  });
});
