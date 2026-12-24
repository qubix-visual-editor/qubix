import * as z from "zod/mini";

import {
  createSchemaAndDefaultsFromFields,
  createSchemaFromFields,
  field,
  type FieldDefinitionsMap,
  type InferPropsFromFieldDefinitions,
} from "@/schema";

export const imageCatalogProps = {
  url: field.url({
    accept: ["image/*"],
    label: "Image",
    placeholder: "Enter image URL...",
    trackAspect: true,
    default: [{ url: "https://placehold.jp/3d4070/ffffff/896x504.png" }],
  }),
  link: field.link({
    label: "Link",
    placeholder: "Enter link...",
    default: { href: "#" },
  }),
  loading: field.select({
    label: "Image loading",
    options: ["lazy", "eager"],
    getOptionLabel: (value) => ({ lazy: "Lazy", eager: "Eager" })[value],
  }),
  objectFit: field.select({
    label: "Object fit",
    options: ["cover", "contain", "fill", "none", "scale-down"],
    getOptionLabel: (value) =>
      ({
        cover: "Cover",
        contain: "Contain",
        fill: "Fill",
        none: "None",
        "scale-down": "Scale down",
      })[value],
  }),
} as const satisfies FieldDefinitionsMap;

export type ImageProps = InferPropsFromFieldDefinitions<typeof imageCatalogProps>;

export const imagePropsSchema = createSchemaFromFields(
  imageCatalogProps,
) as z.ZodMiniType<ImageProps>;

export const { defaultProps: defaultImageProps } =
  createSchemaAndDefaultsFromFields(imageCatalogProps);
