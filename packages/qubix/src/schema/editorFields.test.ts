import { describe, expect, it } from "vitest";
import * as z from "zod/mini";

import { deviceTupleSchema } from "../validation/commonSchemas";

import {
  createSchemaAndDefaultsFromFields,
  createSchemaFromFields,
  editorField,
  field,
  getEditorFieldMetadata,
} from "./editorFields";

describe("field builders", () => {
  it("builds schema and default props from field definitions", () => {
    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      title: field.text({ label: "Title", default: "Hero" }),
      isVisible: field.boolean({ label: "Visible", default: true, responsive: false }),
      variant: field.select({
        label: "Variant",
        options: ["primary", "secondary"],
        default: "primary",
        responsive: false,
      }),
    });

    expect(defaultProps).toEqual({
      title: "Hero",
      isVisible: true,
      variant: "primary",
    });

    const result = schema.safeParse({
      title: "Updated",
      isVisible: false,
      variant: "secondary",
    });

    expect(result.success).toBe(true);
  });

  it("rejects partial parse when required fields with defaults are missing", () => {
    const { schema } = createSchemaAndDefaultsFromFields({
      title: field.text({ label: "Title", default: "Hero" }),
      isVisible: field.boolean({ label: "Visible", default: true, responsive: false }),
    });

    expect(schema.safeParse({ title: "Updated" }).success).toBe(false);
    expect(schema.safeParse({ isVisible: false }).success).toBe(false);
    expect(schema.safeParse({ title: "Updated", isVisible: false }).success).toBe(true);
  });

  it("stores creation defaults in editor metadata instead of z._default", () => {
    const { schema } = createSchemaAndDefaultsFromFields({
      title: field.text({ label: "Title", default: "Hero" }),
    });

    expect(
      getEditorFieldMetadata((schema as z.ZodMiniObject).shape.title as unknown as z.core.$ZodType),
    ).toMatchObject({
      type: "input",
      label: "Title",
      defaultValue: "Hero",
    });
  });

  it("rejects responsive fields with scalar default", () => {
    expect(() =>
      field.select({
        label: "Variant",
        options: ["primary", "secondary"],
        // @ts-expect-error scalar default is invalid for responsive fields
        default: "primary",
      }),
    ).toThrow(/tuple default/i);
  });

  it("rejects non-responsive fields with tuple default", () => {
    expect(() =>
      field.url({
        accept: ["image/*"],
        label: "Image",
        default: ["https://example.com/image.png"],
        responsive: false,
      }),
    ).toThrow(/scalar default/i);
  });

  it("builds optional scalar image when responsive is false", () => {
    const imageField = field.url({
      accept: ["image/*"],
      label: "Brand logo",
      responsive: false,
    });

    expect(imageField.isOptional).toBe(true);
    expect(imageField.responsive).toBe(false);

    const { schema } = createSchemaAndDefaultsFromFields({
      brandLogo: imageField,
    });

    expect(schema.safeParse({}).success).toBe(true);
    expect(schema.safeParse({ brandLogo: "https://example.com/logo.png" }).success).toBe(true);
    expect(schema.safeParse({ brandLogo: ["https://example.com/logo.png"] }).success).toBe(false);
  });

  it("builds responsive select, boolean, number and color fields from tuple defaults", () => {
    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      variant: field.select({
        label: "Variant",
        options: ["primary", "secondary"],
        default: ["primary"],
      }),
      fullSize: field.boolean({
        label: "Full width",
        default: [false],
      }),
      slideCount: field.number({
        label: "Slide count",
        default: [4, 2],
      }),
      color: field.color({
        label: "Color",
        presets: ["#000000", "#ffffff"],
        default: ["#000000"],
      }),
    });

    expect(defaultProps).toEqual({
      variant: ["primary"],
      fullSize: [false],
      slideCount: [4, 2],
      color: ["#000000"],
    });

    expect(
      getEditorFieldMetadata(
        (schema as z.ZodMiniObject).shape.variant as unknown as z.core.$ZodType,
      ),
    ).toMatchObject({
      type: "select",
      label: "Variant",
      options: ["primary", "secondary"],
    });
    expect(
      getEditorFieldMetadata(
        (schema as z.ZodMiniObject).shape.fullSize as unknown as z.core.$ZodType,
      ),
    ).toMatchObject({
      type: "switch",
      label: "Full width",
    });
    expect(
      getEditorFieldMetadata(
        (schema as z.ZodMiniObject).shape.slideCount as unknown as z.core.$ZodType,
      ),
    ).toMatchObject({
      type: "input",
      label: "Slide count",
      inputType: "number",
    });
    expect(
      getEditorFieldMetadata((schema as z.ZodMiniObject).shape.color as unknown as z.core.$ZodType),
    ).toMatchObject({
      type: "color",
      label: "Color",
      presets: ["#000000", "#ffffff"],
    });

    const result = schema.safeParse({
      variant: ["secondary"],
      fullSize: [true],
      slideCount: [3, 1],
      color: ["#ffffff"],
    });

    expect(result.success).toBe(true);
  });

  it("does not throw when editorField metadata is attached to the same schema twice", () => {
    const sharedSchema = z.string();

    expect(() => {
      editorField.input(sharedSchema, { label: "First" });
      editorField.input(sharedSchema, { label: "Second" });
    }).not.toThrow();

    expect(getEditorFieldMetadata(sharedSchema as unknown as z.core.$ZodType)).toMatchObject({
      type: "input",
      label: "Second",
    });
  });

  it("attaches metadata when using field.custom", () => {
    const customField = field.custom({
      schema: z.string(),
      default: "",
      metadata: {
        type: "input",
        label: "Custom",
      },
    });

    const metadata = getEditorFieldMetadata(customField.schema as unknown as z.core.$ZodType);

    expect(metadata).toMatchObject({
      type: "input",
      label: "Custom",
    });
  });

  it("attaches custom render metadata when using field.custom with render", () => {
    const render = () => null;
    const customField = field.custom({
      schema: deviceTupleSchema(z.string()),
      responsive: true,
      label: "Aspect ratio",
      visibility: true,
      render,
    });

    const metadata = getEditorFieldMetadata(customField.schema as unknown as z.core.$ZodType);

    expect(metadata).toMatchObject({
      type: "custom",
      label: "Aspect ratio",
      visibility: true,
      deviceTuple: true,
      render,
    });
  });

  it("attaches createDefaultItem to list field metadata", () => {
    const createDefaultItem = () => ({ label: "Home", slug: "product-1" });
    const listField = field.list({
      label: "Navigation",
      itemSchema: createSchemaFromFields({
        label: field.text({ label: "Label", default: "Link" }),
        slug: field.text({ label: "Slug", default: "" }),
      }),
      default: [],
      createDefaultItem,
    });

    const metadata = getEditorFieldMetadata(listField.schema as unknown as z.core.$ZodType);

    expect(metadata).toMatchObject({
      type: "list",
      label: "Navigation",
      createDefaultItem,
    });
  });

  it("throws when field.custom receives both metadata and render", () => {
    expect(() =>
      field.custom({
        schema: z.string(),
        label: "Broken",
        metadata: { type: "input", label: "Broken" },
        render: () => null,
      }),
    ).toThrow('field.custom: use either "metadata" or "render", not both.');
  });

  it("throws when field.custom render is used without label", () => {
    expect(() =>
      field.custom({
        schema: z.string(),
        render: () => null,
      }),
    ).toThrow('field.custom: "label" is required when using "render".');
  });

  it("attaches unwrapObject metadata to object schemas", () => {
    const schema = editorField.unwrapObject(
      z.object({
        slug: z.string(),
      }),
    );

    expect(getEditorFieldMetadata(schema as unknown as z.core.$ZodType)).toMatchObject({
      type: "unwrapObject",
    });
  });

  it("attaches search picker metadata to unwrapObject schemas", () => {
    const searchPicker = {
      adapterKey: "product",
      title: "Product search",
    };
    const schema = editorField.unwrapObject(
      z.object({
        slug: z.string(),
      }),
      {
        label: "Product",
        searchPicker,
        getOptionLabel: (item) => String((item as { name?: string }).name ?? "Product"),
      },
    );

    const metadata = getEditorFieldMetadata(schema as unknown as z.core.$ZodType);

    expect(metadata).toMatchObject({
      type: "unwrapObject",
      label: "Product",
      searchPicker,
    });
    expect(metadata?.type).toBe("unwrapObject");

    if (metadata?.type !== "unwrapObject") return;

    expect(metadata.getOptionLabel?.({ name: "Sneakers" })).toBe("Sneakers");
  });

  it("auto-assigns number parser for inputType number", () => {
    const schema = editorField.input(z.number(), {
      label: "Count",
      inputType: "number",
    });

    const metadata = getEditorFieldMetadata(schema as unknown as z.core.$ZodType);

    expect(metadata?.type).toBe("input");

    if (metadata?.type !== "input") return;

    expect(metadata.parse?.("10")).toBe(10);
    expect(metadata.parse?.("abc")).toBeUndefined();
  });

  it("keeps custom parser for inputType number", () => {
    const customParse = (raw: string) => Number(raw) * 2;
    const schema = editorField.input(z.number(), {
      label: "Count",
      inputType: "number",
      parse: customParse,
    });

    const metadata = getEditorFieldMetadata(schema as unknown as z.core.$ZodType);

    expect(metadata?.type).toBe("input");

    if (metadata?.type !== "input") return;

    expect(metadata.parse).toBe(customParse);
    expect(metadata.parse?.("5")).toBe(10);
  });

  it("attaches disabled metadata for text fields", () => {
    const { schema } = createSchemaAndDefaultsFromFields({
      slug: field.text({
        label: "Slug",
        default: "product",
        isDisabled: true,
      }),
    });

    expect(
      getEditorFieldMetadata((schema as z.ZodMiniObject).shape.slug as unknown as z.core.$ZodType),
    ).toMatchObject({
      type: "input",
      label: "Slug",
      inputType: "text",
      isDisabled: true,
    });
  });

  it("attaches url metadata to schemas", () => {
    const schema = editorField.url(z.string(), {
      label: "Video URL",
      placeholder: "https://...",
      hint: "YouTube, VK, Rutube",
      accept: ["video/*"],
      trackAspect: true,
    });

    expect(getEditorFieldMetadata(schema as unknown as z.core.$ZodType)).toMatchObject({
      type: "url",
      label: "Video URL",
      placeholder: "https://...",
      hint: "YouTube, VK, Rutube",
      accept: ["video/*"],
      trackAspect: true,
    });
  });

  it("builds responsive image fields from tuple defaults", () => {
    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      url: field.url({
        accept: ["image/*"],
        label: "Image",
        placeholder: "https://...",
        default: ["https://example.com/desktop.png", "https://example.com/mobile.png"],
      }),
    });

    expect(defaultProps).toEqual({
      url: ["https://example.com/desktop.png", "https://example.com/mobile.png"],
    });

    expect(
      getEditorFieldMetadata((schema as z.ZodMiniObject).shape.url as unknown as z.core.$ZodType),
    ).toMatchObject({
      type: "url",
      label: "Image",
      placeholder: "https://...",
    });

    const result = schema.safeParse({
      url: ["https://example.com/updated.png"],
    });

    expect(result.success).toBe(true);
  });

  it("attaches trackAspect metadata to image fields", () => {
    const { schema } = createSchemaAndDefaultsFromFields({
      url: field.url({
        accept: ["image/*"],
        label: "Image",
        placeholder: "https://...",
        trackAspect: true,
        default: [{ url: "https://example.com/image.png" }],
      }),
    });

    expect(
      getEditorFieldMetadata((schema as z.ZodMiniObject).shape.url as unknown as z.core.$ZodType),
    ).toMatchObject({
      type: "url",
      label: "Image",
      placeholder: "https://...",
      trackAspect: true,
    });
  });

  it("keeps trackAspect metadata when image field is wrapped with optional", () => {
    const { schema } = createSchemaAndDefaultsFromFields({
      url: field
        .url({
          accept: ["image/*"],
          label: "Image",
          trackAspect: true,
          default: { url: "https://example.com/image.png" },
          responsive: false,
        })
        .optional(),
    });

    expect(
      getEditorFieldMetadata((schema as z.ZodMiniObject).shape.url as unknown as z.core.$ZodType),
    ).toMatchObject({
      type: "url",
      label: "Image",
      trackAspect: true,
    });
  });

  it("builds trackAspect image fields with object and tuple values", () => {
    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      url: field.url({
        accept: ["image/*"],
        label: "Image",
        trackAspect: true,
        default: [{ url: "https://example.com/desktop.png" }],
      }),
    });

    expect(defaultProps).toEqual({
      url: [{ url: "https://example.com/desktop.png" }],
    });
    expect(
      schema.safeParse({
        url: [{ url: "https://example.com/updated.png", aspect: "896x504" }],
      }).success,
    ).toBe(true);
    expect(
      schema.safeParse({
        url: [
          { url: "https://example.com/desktop.png", aspect: "1920x1080" },
          { url: "https://example.com/mobile.png", aspect: "375x211" },
        ],
      }).success,
    ).toBe(true);
  });

  it("builds responsive url fields from tuple defaults", () => {
    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      src: field.url({
        label: "Video URL",
        placeholder: "https://...",
        hint: "YouTube, VK, Rutube",
        accept: ["video/*"],
        trackAspect: true,
        default: [{ url: "https://example.com/video" }],
      }),
    });

    expect(defaultProps).toEqual({
      src: [{ url: "https://example.com/video" }],
    });

    expect(
      getEditorFieldMetadata((schema as z.ZodMiniObject).shape.src as unknown as z.core.$ZodType),
    ).toMatchObject({
      type: "url",
      label: "Video URL",
      placeholder: "https://...",
      hint: "YouTube, VK, Rutube",
      accept: ["video/*"],
      trackAspect: true,
    });
  });

  it("builds auto-optional textarea fields without default in config", () => {
    const altField = field.textarea({ label: "Alt" });

    expect(altField.isOptional).toBe(true);
    expect(altField.defaultValue).toBeUndefined();

    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      name: field.textarea({ label: "Name", default: "Product name" }),
      alt: altField,
    });

    expect(defaultProps).toEqual({
      name: "Product name",
    });

    expect(
      getEditorFieldMetadata((schema as z.ZodMiniObject).shape.alt as unknown as z.core.$ZodType),
    ).toMatchObject({
      type: "textarea",
      label: "Alt",
    });

    const withoutAlt = schema.safeParse({
      name: "Product name",
    });

    expect(withoutAlt.success).toBe(true);

    if (withoutAlt.success) {
      expect(withoutAlt.data.alt).toBeUndefined();
    }

    const withAlt = schema.safeParse({
      name: "Product name",
      alt: "Product alt text",
    });

    expect(withAlt.success).toBe(true);

    if (withAlt.success) {
      expect(withAlt.data.alt).toBe("Product alt text");
    }
  });

  it("is idempotent when optional is called on auto-optional textarea field", () => {
    const optionalField = field.textarea({ label: "Alt" }).optional().optional();

    expect(optionalField.isOptional).toBe(true);
    expect(optionalField.defaultValue).toBeUndefined();
  });

  it("builds auto-optional scalar image fields when responsive is false", () => {
    const imageField = field.url({
      accept: ["image/*"],
      label: "Product image",
      responsive: false,
    });

    expect(imageField.isOptional).toBe(true);
    expect(imageField.defaultValue).toBeUndefined();
    expect(imageField.responsive).toBe(false);

    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      slug: field.text({ label: "Slug", default: "product" }),
      image: imageField,
      brandLogo: field.url({
        accept: ["image/*"],
        label: "Brand logo",
        responsive: false,
      }),
    });

    expect(defaultProps).toEqual({
      slug: "product",
    });

    expect(
      getEditorFieldMetadata((schema as z.ZodMiniObject).shape.image as unknown as z.core.$ZodType),
    ).toMatchObject({
      type: "url",
      label: "Product image",
    });

    const withoutImage = schema.safeParse({
      slug: "product",
    });

    expect(withoutImage.success).toBe(true);

    if (withoutImage.success) {
      expect(withoutImage.data.image).toBeUndefined();
    }

    const withImage = schema.safeParse({
      slug: "product",
      image: "https://example.com/product.png",
    });

    expect(withImage.success).toBe(true);

    if (withImage.success) {
      expect(withImage.data.image).toBe("https://example.com/product.png");
    }
  });

  it("treats default + optional() as non-required for scalar image fields", () => {
    const imageField = field
      .url({
        accept: ["image/*"],
        label: "Product image",
        default: "https://example.com/default.png",
        responsive: false,
      })
      .optional();

    expect(imageField.isOptional).toBe(true);
    expect(imageField.defaultValue).toBeUndefined();

    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      image: imageField,
    });

    expect(defaultProps).toEqual({});
    expect(schema.safeParse({}).success).toBe(true);
    expect(schema.safeParse({ image: "https://example.com/override.png" }).success).toBe(true);

    expect(
      getEditorFieldMetadata((schema as z.ZodMiniObject).shape.image as unknown as z.core.$ZodType),
    ).toMatchObject({
      type: "url",
      label: "Product image",
      defaultValue: "https://example.com/default.png",
    });
  });

  it("builds optional scalar image without default and responsive false", () => {
    const imageField = field.url({
      accept: ["image/*"],
      label: "Product image",
      responsive: false,
    });

    expect(imageField.isOptional).toBe(true);
    expect(imageField.defaultValue).toBeUndefined();

    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      slug: field.text({ label: "Slug", default: "product" }),
      image: imageField,
    });

    expect(defaultProps).toEqual({
      slug: "product",
    });

    expect(
      getEditorFieldMetadata((schema as z.ZodMiniObject).shape.image as unknown as z.core.$ZodType),
    ).toMatchObject({
      type: "url",
      label: "Product image",
    });

    const withoutImage = schema.safeParse({
      slug: "product",
    });

    expect(withoutImage.success).toBe(true);

    if (withoutImage.success) {
      expect(withoutImage.data.image).toBeUndefined();
    }

    const withImage = schema.safeParse({
      slug: "product",
      image: "https://example.com/product.png",
    });

    expect(withImage.success).toBe(true);

    if (withImage.success) {
      expect(withImage.data.image).toBe("https://example.com/product.png");
    }
  });

  it("is idempotent when optional is called on auto-optional image field", () => {
    const optionalField = field
      .url({
        accept: ["image/*"],
        label: "Product image",
        responsive: false,
      })
      .optional()
      .optional();

    expect(optionalField.isOptional).toBe(true);
    expect(optionalField.defaultValue).toBeUndefined();
  });

  it("stores typography variant select metadata with groups and preview", () => {
    const optionGroups = [{ title: "Headings", options: ["leading-h1"] as const }];
    const { schema } = createSchemaAndDefaultsFromFields({
      variant: field.select({
        label: "Text style",
        options: ["leading-h1", "body-regular"] as const,
        default: ["body-regular"],
        getOptionLabel: (value) => (value === "leading-h1" ? "Heading H1" : "Text — regular"),
        getOptionPreview: () => ({ style: { fontSize: "19px" } }),
        optionGroups,
        display: "typographyVariant",
      }),
    });

    expect(
      getEditorFieldMetadata(
        (schema as z.ZodMiniObject).shape.variant as unknown as z.core.$ZodType,
      ),
    ).toMatchObject({
      type: "select",
      label: "Text style",
      display: "typographyVariant",
      optionGroups,
    });
  });

  it("builds auto-optional select fields without default in config", () => {
    const alignField = field.select({
      label: "Text align",
      options: ["left", "center", "right", "justify"] as const,
      display: "iconToggle",
      iconVariant: "text",
    });

    expect(alignField.isOptional).toBe(true);
    expect(alignField.defaultValue).toBeUndefined();

    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      title: field.text({ label: "Title", default: "Hero" }),
      textAlign: alignField,
    });

    expect(defaultProps).toEqual({
      title: "Hero",
    });

    expect(
      getEditorFieldMetadata(
        (schema as z.ZodMiniObject).shape.textAlign as unknown as z.core.$ZodType,
      ),
    ).toMatchObject({
      type: "select",
      label: "Text align",
      options: ["left", "center", "right", "justify"],
      display: "iconToggle",
      iconVariant: "text",
      deviceTuple: true,
    });

    const withoutTextAlign = schema.safeParse({
      title: "Hero",
    });

    expect(withoutTextAlign.success).toBe(true);

    if (withoutTextAlign.success) {
      expect(withoutTextAlign.data.textAlign).toBeUndefined();
    }

    const withTextAlign = schema.safeParse({
      title: "Hero",
      textAlign: ["center"],
    });

    expect(withTextAlign.success).toBe(true);

    if (withTextAlign.success) {
      expect(withTextAlign.data.textAlign).toEqual(["center"]);
    }
  });

  it("builds auto-optional boolean fields without default in config", () => {
    const autoplayField = field.boolean({ label: "Autoplay" });

    expect(autoplayField.isOptional).toBe(true);
    expect(autoplayField.defaultValue).toBeUndefined();

    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      src: field.url({ label: "Video URL", default: ["https://example.com/video"] }),
      autoplay: autoplayField,
      showControls: field.boolean({ label: "Controls", default: [true] }),
    });

    expect(defaultProps).toEqual({
      src: ["https://example.com/video"],
      showControls: [true],
    });

    expect(
      getEditorFieldMetadata(
        (schema as z.ZodMiniObject).shape.autoplay as unknown as z.core.$ZodType,
      ),
    ).toMatchObject({
      type: "switch",
      label: "Autoplay",
    });

    const withoutAutoplay = schema.safeParse({
      src: ["https://example.com/video"],
      showControls: [true],
    });

    expect(withoutAutoplay.success).toBe(true);

    if (withoutAutoplay.success) {
      expect(withoutAutoplay.data.autoplay).toBeUndefined();
    }

    const withAutoplay = schema.safeParse({
      src: ["https://example.com/video"],
      showControls: [true],
      autoplay: [true],
    });

    expect(withAutoplay.success).toBe(true);

    if (withAutoplay.success) {
      expect(withAutoplay.data.autoplay).toEqual([true]);
    }
  });

  it("builds optional scalar boolean when responsive is false", () => {
    const showAsListField = field.boolean({ label: "Show as list", responsive: false });

    expect(showAsListField.isOptional).toBe(true);
    expect(showAsListField.responsive).toBe(false);

    const { schema } = createSchemaAndDefaultsFromFields({
      src: field.url({ label: "Video URL", default: ["https://example.com/video"] }),
      showAsList: showAsListField,
    });

    expect(schema.safeParse({ src: ["https://example.com/video"] }).success).toBe(true);
    expect(schema.safeParse({ src: ["https://example.com/video"], showAsList: true }).success).toBe(
      true,
    );
    expect(
      schema.safeParse({ src: ["https://example.com/video"], showAsList: [true] }).success,
    ).toBe(false);
  });

  it("builds auto-optional number fields without default in config", () => {
    const slideCountField = field.number({
      label: "Slide count",
      classNames: { input: "h-10" },
    });

    expect(slideCountField.isOptional).toBe(true);
    expect(slideCountField.defaultValue).toBeUndefined();

    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      showArrows: field.boolean({ label: "Show arrows", default: [true] }),
      slideCount: slideCountField,
    });

    expect(defaultProps).toEqual({
      showArrows: [true],
    });

    const withoutSlideCount = schema.safeParse({
      showArrows: [true],
    });

    expect(withoutSlideCount.success).toBe(true);

    if (withoutSlideCount.success) {
      expect(withoutSlideCount.data.slideCount).toBeUndefined();
    }

    const withSlideCount = schema.safeParse({
      showArrows: [true],
      slideCount: [4, 2],
    });

    expect(withSlideCount.success).toBe(true);

    if (withSlideCount.success) {
      expect(withSlideCount.data.slideCount).toEqual([4, 2]);
    }
  });

  it("builds optional scalar number when responsive is false", () => {
    const idField = field.number({ label: "ID", responsive: false });

    expect(idField.isOptional).toBe(true);
    expect(idField.responsive).toBe(false);

    const { schema } = createSchemaAndDefaultsFromFields({
      slug: field.text({ label: "Slug", default: "product" }),
      id: idField,
    });

    expect(schema.safeParse({ slug: "product" }).success).toBe(true);
    expect(schema.safeParse({ slug: "product", id: 1 }).success).toBe(true);
    expect(schema.safeParse({ slug: "product", id: [1] }).success).toBe(false);
  });

  it("builds auto-optional color fields without default in config", () => {
    const colorField = field.color({
      label: "Color",
      presets: ["#000000", "#ffffff"],
    });

    expect(colorField.isOptional).toBe(true);
    expect(colorField.defaultValue).toBeUndefined();

    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      title: field.text({ label: "Title", default: "Hero" }),
      color: colorField,
    });

    expect(defaultProps).toEqual({
      title: "Hero",
    });
    expect(schema.safeParse({ title: "Hero" }).success).toBe(true);
    expect(schema.safeParse({ title: "Hero", color: ["#000000"] }).success).toBe(true);
  });

  it("builds optional custom fields without editor metadata", () => {
    const brandLogo = field.custom({
      schema: z.optional(z.string()),
    });

    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      brandLogo,
    });

    expect(defaultProps).toEqual({});
    expect(schema.safeParse({}).success).toBe(true);
    expect(schema.safeParse({ brandLogo: "other.png" }).success).toBe(true);
  });

  it("builds responsive custom fields", () => {
    const aspectField = field.custom({
      schema: deviceTupleSchema(z.string()),
      responsive: true,
    });

    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      aspect: aspectField,
    });

    expect(defaultProps).toEqual({});
    expect(aspectField.responsive).toBe(true);
    expect(schema.safeParse({ aspect: ["896x504"] }).success).toBe(true);
    expect(schema.safeParse({ aspect: ["896x504", "375x211"] }).success).toBe(true);
  });

  it("treats default + optional() as non-required for boolean fields", () => {
    const loopField = field
      .boolean({ label: "Loop", default: false, responsive: false })
      .optional();
    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      loop: loopField,
    });

    expect(loopField.isOptional).toBe(true);
    expect(defaultProps).toEqual({});
    expect(schema.safeParse({}).success).toBe(true);
    expect(schema.safeParse({ loop: true }).success).toBe(true);
  });

  it("rejects partial product-like objects without applying field defaults", () => {
    const { schema } = createSchemaAndDefaultsFromFields({
      id: field.number({ label: "ID", default: 1, responsive: false }),
      slug: field.textarea({ label: "Slug", default: "product" }),
      image: field.url({
        accept: ["image/*"],
        label: "Image",
        default: "https://example.com/image.png",
        responsive: false,
      }),
      brandLogo: field.url({
        accept: ["image/*"],
        label: "Brand logo",
        responsive: false,
      }),
      brandName: field.text({ label: "Brand", default: "Brand" }),
      name: field.textarea({ label: "Name", default: "Product name" }),
      price: field.number({ label: "Price", default: 0, responsive: false }),
      alt: field.textarea({ label: "Alt" }),
    });

    const partialProduct = {
      id: 1,
      slug: "product",
      price: 9,
    };

    expect(schema.safeParse(partialProduct).success).toBe(false);
    expect(
      schema.safeParse({
        ...partialProduct,
        image: "https://example.com/image.png",
        brandName: "Brand",
        name: "Product name",
      }).success,
    ).toBe(true);
    expect(
      schema.safeParse({
        ...partialProduct,
        image: "https://example.com/image.png",
        brandName: "Brand",
        name: "Product name",
        brandLogo: "https://example.com/logo.png",
      }).success,
    ).toBe(true);
  });
});
