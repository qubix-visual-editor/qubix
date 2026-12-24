import { describe, expect, it } from "vitest";
import * as z from "zod/mini";

import { textCatalogProps } from "@/integration/Text/types";
import { editorField, field, createSchemaAndDefaultsFromFields } from "@/schema/editorFields";
import { deviceTupleSchema } from "@/validation";

import { createFieldsFromSchema } from "./createFieldsFromSchema";

describe("createFieldsFromSchema", () => {
  it("creates sidebar fields for text block", () => {
    const { schema, defaultProps } = createSchemaAndDefaultsFromFields(textCatalogProps);
    const fields = createFieldsFromSchema<"text">(schema, defaultProps);

    expect(fields).toHaveLength(2);
    expect(fields).toMatchObject([
      {
        type: "color",
        key: "color",
        label: "Color",
        responsive: true,
      },
      {
        type: "select",
        key: "textAlign",
        label: "Text align",
        responsive: true,
      },
    ]);
  });

  it("marks optional vs required from Zod wrapper", () => {
    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      title: field.boolean({ label: "Visible", default: true, responsive: false }),
      color: field.color({ label: "Color" }),
    });
    const fields = createFieldsFromSchema(schema, defaultProps);

    expect(fields.find((f) => "key" in f && f.key === "title")).toMatchObject({
      isOptional: false,
    });
    expect(fields.find((f) => "key" in f && f.key === "color")).toMatchObject({
      isOptional: true,
    });
  });

  it("creates top-level url fields", () => {
    const schema = z.object({
      src: editorField.url(z.string(), {
        label: "Video link",
        placeholder: "Enter link...",
        hint: "YouTube, VK, and Rutube are supported",
      }),
      description: editorField.textarea(z.string(), { label: "Description" }),
    });

    const fields = createFieldsFromSchema<"video">(schema, {
      src: "https://example.com/video",
      description: "Hidden textarea",
    });

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "url",
      key: "src",
      label: "Video link",
      placeholder: "Enter link...",
      hint: "YouTube, VK, and Rutube are supported",
      defaultValue: "https://example.com/video",
    });
  });

  it("creates url fields with device tuple defaults", () => {
    const schema = z.object({
      src: editorField.url(
        z.optional(deviceTupleSchema(z.string().check(z.minLength(1, "Video URL is required")))),
        {
          label: "Video link",
          placeholder: "Enter video link (YouTube, VK, Rutube)...",
          hint: "YouTube, VK, and Rutube links are supported",
        },
      ),
    });

    const fields = createFieldsFromSchema<"video">(schema, {
      src: ["https://vkvideo.ru/video_ext.php?oid=-1&id=1"],
    });

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "url",
      key: "src",
      label: "Video link",
      defaultValue: ["https://vkvideo.ru/video_ext.php?oid=-1&id=1"],
    });
  });

  it("does not create top-level input and textarea fields", () => {
    const schema = z.object({
      title: editorField.input(z.string(), { label: "Title" }),
      description: editorField.textarea(z.string(), { label: "Description" }),
      isVisible: editorField.switch(z.boolean(), { label: "Show block" }),
    });

    const fields = createFieldsFromSchema<"newsletter">(schema, {
      title: "Stay ahead of new drops",
      description:
        "Subscribe to our newsletter for collection drops, personal offers, and weekly outfit picks.",
      isVisible: true,
    });

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "switch",
      key: "isVisible",
      label: "Show block",
    });
  });

  it("keeps top-level input and textarea fields visible when visibility=true", () => {
    const schema = z.object({
      title: editorField.input(z.string(), { label: "Title", visibility: true }),
      description: editorField.textarea(z.string(), { label: "Description", visibility: true }),
      isVisible: editorField.switch(z.boolean(), { label: "Show block" }),
    });

    const fields = createFieldsFromSchema<"newsletter">(schema, {
      title: "Stay ahead of new drops",
      description:
        "Subscribe to our newsletter for collection drops, personal offers, and weekly outfit picks.",
      isVisible: true,
    });

    expect(fields).toHaveLength(3);
    expect(fields).toMatchObject([
      {
        type: "input",
        key: "title",
        label: "Title",
      },
      {
        type: "textarea",
        key: "description",
        label: "Description",
      },
      {
        type: "switch",
        key: "isVisible",
        label: "Show block",
      },
    ]);
  });

  it("maps isDisabled metadata for visible input fields", () => {
    const schema = z.object({
      slug: editorField.input(z.string(), {
        label: "Slug",
        visibility: true,
        isDisabled: true,
      }),
    });

    const fields = createFieldsFromSchema<"productCard">(schema, {
      slug: "winter-boots",
    });

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "input",
      key: "slug",
      label: "Slug",
      isDisabled: true,
    });
  });

  it("creates fields only for schema properties with editor metadata", () => {
    const schema = z.object({
      slideCount: editorField.select(z.optional(z.array(z.number())), {
        label: "Quantity",
        options: [1, 2, 3],
        getOptionLabel: (value) => `${value} pcs`,
      }),
      showArrows: z.optional(z.boolean()),
    });

    const fields = createFieldsFromSchema<"carousel">(schema, {
      slideCount: [2],
    });

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "select",
      key: "slideCount",
      label: "Quantity",
      options: [1, 2, 3],
      defaultValue: [2],
    });
  });

  it("keeps conditional metadata executable through the generated field", () => {
    const schema = z.object({
      columnsCount: editorField.select(z.optional(z.array(z.string())), {
        label: "Columns",
        options: ["2", "3"],
        when: (ctx) => ctx.getProp("variant", "carousel") !== "carousel",
      }),
    });

    const [field] = createFieldsFromSchema<"productCards">(schema);

    expect(
      field?.when?.({
        getProp: () => "grid",
      } as never),
    ).toBe(true);
  });

  it("creates list fields with nested item fields from schema metadata", () => {
    const schema = z.object({
      options: editorField.list(
        z.array(
          z.object({
            title: editorField.input(z.string(), { label: "Title" }),
            description: editorField.textarea(z.string(), { label: "Description" }),
            hidden: z.string(),
          }),
        ),
        {
          label: "Features",
          getOptionLabel: (item) => {
            const option = field.infer<{ title?: unknown }>(item);
            return option?.title !== undefined ? String(option.title) : "Item";
          },
          getOptionSubtitle: (item, index) => {
            const option = field.infer<{ description?: unknown }>(item);
            return option?.description !== undefined
              ? `${index + 1}. ${String(option.description)}`
              : `Item ${index + 1}`;
          },
          getOptionBadge: (item) => {
            const option = field.infer<{ title?: unknown }>(item);
            return option?.title !== undefined ? String(String(option.title).length) : "";
          },
          getOptionImage: (item) => {
            const option = field.infer<{ image?: unknown }>(item);
            return typeof option?.image === "string" ? option.image : undefined;
          },
          searchPicker: {
            adapterKey: "product",
            title: "Search products",
            replaceActionLabel: "Replace product",
            keepOpenOnAdd: true,
            closeOnReplace: true,
          },
          when: (ctx) => Array.isArray(ctx.getProp("options")),
        },
      ),
    });

    const fields = createFieldsFromSchema<"advantages">(schema, {
      options: [{ title: "A", description: "B", hidden: "x" }],
    });

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "list",
      key: "options",
      label: "Features",
      defaultValue: [{ title: "A", description: "B", hidden: "x" }],
      searchPicker: {
        adapterKey: "product",
        title: "Search products",
        replaceActionLabel: "Replace product",
        keepOpenOnAdd: true,
        closeOnReplace: true,
      },
      itemFields: [
        { type: "input", key: "title", label: "Title", defaultValue: "A" },
        { type: "textarea", key: "description", label: "Description", defaultValue: "B" },
      ],
    });
    expect(fields[0]?.type).toBe("list");
    if (fields[0]?.type === "list") {
      expect(fields[0].getOptionSubtitle?.({ description: "Desc" }, 1)).toBe("2. Desc");
      expect(fields[0].getOptionBadge?.({ title: "Test" }, 0)).toBe("4");
      expect(fields[0].getOptionImage?.({ image: "https://example.com/image.png" }, 0)).toBe(
        "https://example.com/image.png",
      );
    }
    expect(
      fields[0]?.when?.({
        getProp: () => [{ title: "A" }],
      } as never),
    ).toBe(true);
    if (fields[0]?.type === "list") {
      expect(fields[0]).not.toHaveProperty("sortable");
    }
  });

  it("creates nested list fields inside list item fields", () => {
    const linkSchema = z.object({
      label: editorField.input(z.string(), { label: "Text" }),
      href: editorField.input(z.string(), { label: "URL" }),
    });
    const columnSchema = z.object({
      title: editorField.input(z.string(), { label: "Column" }),
      links: editorField.list(z.array(linkSchema), {
        label: "Links",
        getOptionLabel: (item) => {
          const link = field.infer<{ label?: unknown }>(item);
          return link?.label !== undefined ? String(link.label) : "Link";
        },
      }),
    });
    const schema = z.object({
      columns: editorField.list(z.array(columnSchema), {
        label: "Columns",
        getOptionLabel: (item) => {
          const column = field.infer<{ title?: unknown }>(item);
          return column?.title !== undefined ? String(column.title) : "Column";
        },
      }),
    });

    const fields = createFieldsFromSchema<"footer">(schema, {
      columns: [
        {
          title: "Product",
          links: [{ label: "Features", href: "#" }],
        },
      ],
    });

    expect(fields).toHaveLength(1);
    expect(fields[0]?.type).toBe("list");
    if (fields[0]?.type !== "list") return;

    const linksField = fields[0].itemFields.find((itemField) => itemField.key === "links");
    expect(linksField).toMatchObject({
      type: "list",
      key: "links",
      label: "Links",
      itemFields: [
        { type: "input", key: "label", label: "Text" },
        { type: "input", key: "href", label: "URL" },
      ],
    });
  });

  it("creates list item defaults from nested field builders", () => {
    const schema = z.object({
      options: field.list({
        label: "Features",
        itemSchema: z.object({
          title: field.text({ label: "Title", default: "New title" }).schema,
          position: field.number({ label: "Position", default: 1, responsive: false }).schema,
          hidden: z.string(),
        }),
        default: [],
      }).schema,
    });

    const fields = createFieldsFromSchema<"advantages">(schema);

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "list",
      key: "options",
      label: "Features",
      defaultValue: undefined,
      itemFields: [
        { type: "input", key: "title", label: "Title", defaultValue: "New title" },
        { type: "input", key: "position", label: "Position", defaultValue: 1 },
      ],
    });
  });

  it("passes createDefaultItem from list field metadata", () => {
    const createDefaultItem = () => ({ title: "Dynamic", slug: "product-1" });
    const schema = z.object({
      options: field.list({
        label: "Features",
        itemSchema: z.object({
          title: field.text({ label: "Title", default: "Fallback" }).schema,
          slug: field.text({ label: "Slug", default: "" }).schema,
        }),
        default: [],
        createDefaultItem,
      }).schema,
    });

    const fields = createFieldsFromSchema<"advantages">(schema);

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "list",
      key: "options",
      createDefaultItem,
    });
  });

  it("creates image fields from schema metadata", () => {
    const schema = z.object({
      url: editorField.url(z.array(z.string()), {
        label: "Image",
        placeholder: "Enter image URL...",
        accept: ["image/*"],
        trackAspect: true,
      }),
    });

    const fields = createFieldsFromSchema<"banner">(schema, {
      url: ["https://example.com/image.png"],
    });

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "url",
      key: "url",
      label: "Image",
      placeholder: "Enter image URL...",
      accept: ["image/*"],
      trackAspect: true,
      defaultValue: ["https://example.com/image.png"],
    });
  });

  it("creates fields from nested object schemas using dot-path keys when unwrapObject is set", () => {
    const schema = z.object({
      product: editorField.unwrapObject(
        z.object({
          slug: editorField.input(z.string(), { label: "Slug" }),
          image: editorField.url(z.optional(z.string()), {
            label: "Product image",
            accept: ["image/*"],
            trackAspect: true,
          }),
        }),
      ),
    });

    const fields = createFieldsFromSchema<"productCard">(schema, {
      product: {
        slug: "product",
        image: "https://example.com/product.png",
      },
    });

    expect(fields).toHaveLength(2);
    expect(fields).toMatchObject([
      {
        type: "input",
        key: "product.slug",
        label: "Slug",
        defaultValue: "product",
      },
      {
        type: "url",
        key: "product.image",
        label: "Product image",
        accept: ["image/*"],
        trackAspect: true,
        defaultValue: "https://example.com/product.png",
      },
    ]);
  });

  it("creates object fields from unwrapObject schemas with search picker metadata", () => {
    const schema = z.object({
      product: editorField.unwrapObject(
        z.object({
          slug: editorField.input(z.string(), { label: "Slug" }),
          image: editorField.url(z.optional(z.string()), {
            label: "Product image",
            accept: ["image/*"],
            trackAspect: true,
          }),
          hidden: z.string(),
        }),
        {
          label: "Product",
          getOptionLabel: (item) => {
            const product = field.infer<{ name?: unknown }>(item);
            return product?.name !== undefined ? String(product.name) : "Product";
          },
          getOptionSubtitle: (item) => {
            const product = field.infer<{ id?: unknown }>(item);
            return product?.id !== undefined ? `ID: ${String(product.id)}` : undefined;
          },
          getOptionImage: (item) => {
            const product = field.infer<{ image?: unknown }>(item);
            return typeof product?.image === "string" ? product.image : undefined;
          },
          searchPicker: {
            adapterKey: "product",
            title: "Search product",
            replaceActionLabel: "Replace product",
            closeOnReplace: true,
          },
        },
      ),
    });

    const fields = createFieldsFromSchema<"productCard">(schema, {
      product: {
        slug: "product",
        image: "https://example.com/product.png",
        hidden: "x",
      },
    });

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "object",
      key: "product",
      label: "Product",
      defaultValue: {
        slug: "product",
        image: "https://example.com/product.png",
        hidden: "x",
      },
      searchPicker: {
        adapterKey: "product",
        title: "Search product",
        replaceActionLabel: "Replace product",
        closeOnReplace: true,
      },
      itemFields: [
        { type: "input", key: "slug", label: "Slug", defaultValue: "product" },
        {
          type: "url",
          key: "image",
          label: "Product image",
          accept: ["image/*"],
          trackAspect: true,
          defaultValue: "https://example.com/product.png",
        },
      ],
    });
    expect(fields[0]?.type).toBe("object");
    if (fields[0]?.type === "object") {
      expect(fields[0].getOptionLabel?.({ name: "Sneakers" })).toBe("Sneakers");
      expect(fields[0].getOptionSubtitle?.({ id: 10 })).toBe("ID: 10");
      expect(fields[0].getOptionImage?.({ image: "https://example.com/image.png" })).toBe(
        "https://example.com/image.png",
      );
    }
  });

  it("does not create fields for nested object schemas without unwrapObject metadata", () => {
    const schema = z.object({
      product: z.object({
        slug: editorField.input(z.string(), { label: "Slug" }),
        image: editorField.url(z.optional(z.string()), {
          label: "Product image",
          accept: ["image/*"],
          trackAspect: true,
        }),
      }),
    });

    const fields = createFieldsFromSchema<"productCard">(schema, {
      product: {
        slug: "product",
        image: "https://example.com/product.png",
      },
    });

    expect(fields).toHaveLength(0);
  });

  it("marks optional tuple select fields as responsive", () => {
    const { schema } = createSchemaAndDefaultsFromFields({
      textAlign: field.select({
        label: "Text align",
        options: ["left", "center", "right", "justify"] as const,
        display: "iconToggle",
        iconVariant: "text",
      }),
    });

    const fields = createFieldsFromSchema<"typography">(schema);

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "select",
      key: "textAlign",
      responsive: true,
    });
  });

  it("creates typography variant field with grouped labels and preview metadata", () => {
    const optionGroups = [
      { title: "Headings", options: ["leading-h1"] as const },
      { title: "Body text", options: ["body-regular"] as const },
    ];
    const { schema } = createSchemaAndDefaultsFromFields({
      variant: field.select({
        label: "Text style",
        options: ["leading-h1", "body-regular"] as const,
        default: ["body-regular"],
        getOptionLabel: (value) => (value === "leading-h1" ? "Heading H1" : "Text — regular"),
        getOptionPreview: () => ({ style: { fontSize: "19px" }, className: "app-type-heading" }),
        optionGroups,
        display: "typographyVariant",
      }),
    });

    const fields = createFieldsFromSchema<"typography">(schema);

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "select",
      key: "variant",
      label: "Text style",
      display: "typographyVariant",
      optionGroups,
      responsive: true,
    });

    const variantField = fields[0];
    expect(variantField.type).toBe("select");
    if (variantField.type === "select") {
      const getOptionLabel = variantField.getOptionLabel as ((value: string) => string) | undefined;
      const getOptionPreview = variantField.getOptionPreview as
        | ((value: string) => { style?: { fontSize: string }; className?: string })
        | undefined;

      expect(getOptionLabel?.("leading-h1")).toBe("Heading H1");
      expect(getOptionPreview?.("leading-h1")).toEqual({
        style: { fontSize: "19px" },
        className: "app-type-heading",
      });
    }
  });

  it("does not mark scalar fields as responsive", () => {
    const fields = createFieldsFromSchema<"typography">(
      z.object({
        title: editorField.input(z.string(), { label: "Title" }),
        brandLogo: editorField.url(z.optional(z.string()), {
          label: "Brand logo",
          accept: ["image/*"],
          trackAspect: true,
        }),
      }),
    );

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "url",
      key: "brandLogo",
      accept: ["image/*"],
      trackAspect: true,
    });
    expect(fields[0]).not.toHaveProperty("responsive");
  });

  it("creates image field with trackAspect metadata", () => {
    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      url: field.url({
        accept: ["image/*"],
        label: "Image",
        placeholder: "Enter image URL...",
        trackAspect: true,
        default: [{ url: "https://placehold.jp/3d4070/ffffff/896x504.png" }],
      }),
    });

    const fields = createFieldsFromSchema<"banner">(schema, defaultProps);

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "url",
      key: "url",
      accept: ["image/*"],
      trackAspect: true,
    });
  });

  it("creates custom render field on top-level when visibility=true", () => {
    const render = () => null;
    const { schema, defaultProps } = createSchemaAndDefaultsFromFields({
      title: field.text({ label: "Title", default: "Hello" }),
      aspect: field.custom({
        schema: deviceTupleSchema(z.string()),
        responsive: true,
        label: "Aspect ratio",
        visibility: true,
        render,
      }),
    });

    const fields = createFieldsFromSchema<"banner">(schema, defaultProps);

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "custom",
      label: "Aspect ratio",
      render,
    });
    expect(fields[0]).not.toHaveProperty("key");
  });

  it("hides top-level custom render field without visibility=true", () => {
    const { schema } = createSchemaAndDefaultsFromFields({
      aspect: field.custom({
        schema: deviceTupleSchema(z.string()),
        responsive: true,
        label: "Aspect ratio",
        render: () => null,
      }),
    });

    const fields = createFieldsFromSchema<"banner">(schema);

    expect(fields).toHaveLength(0);
  });

  it("shows nested custom render field without visibility=true", () => {
    const render = () => null;
    const schema = z.object({
      content: editorField.unwrapObject(
        z.object({
          aspect: field.custom({
            schema: deviceTupleSchema(z.string()),
            responsive: true,
            label: "Aspect ratio",
            render,
          }).schema,
        }),
      ),
    });

    const fields = createFieldsFromSchema<"banner">(schema);

    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({
      type: "custom",
      label: "Aspect ratio",
      render,
    });
    expect(fields[0]).not.toHaveProperty("key");
  });
});
