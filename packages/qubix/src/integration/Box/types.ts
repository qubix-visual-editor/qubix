import * as z from "zod/mini";

import {
  createSchemaAndDefaultsFromFields,
  createSchemaFromFields,
  createGridColumnsCountField,
  field,
  type FieldDefinitionsMap,
  type InferPropsFromFieldDefinitions,
} from "@/schema";
import { BASE_GAP_VALUES } from "@/validation";

import { normalizeBoxProps } from "./boxLayout";

const isFlexLayout = (ctx: { getProp: (key: string, defaultValue?: unknown) => unknown }) =>
  ctx.getProp("layoutType", ["flex"]) !== "grid";

const isGridLayout = (ctx: { getProp: (key: string, defaultValue?: unknown) => unknown }) =>
  ctx.getProp("layoutType", ["flex"]) === "grid";

export const boxCatalogProps = {
  layoutType: field.select({
    label: "Layout type",
    options: ["flex", "grid"],
    default: ["flex"],
    getOptionLabel: (value) =>
      ({
        flex: "Flex",
        grid: "Grid",
      })[value],
  }),
  direction: field.select({
    label: "Direction",
    options: ["row", "column"],
    default: ["column"],
    getOptionLabel: (value) =>
      ({
        row: "Horizontal",
        column: "Vertical",
      })[value],
    when: isFlexLayout,
  }),
  reverse: field.boolean({
    label: "Reverse order",
    when: isFlexLayout,
  }),
  gap: field.select({
    label: "Gap between components",
    options: BASE_GAP_VALUES,
    default: ["8"],
  }),
  alignItems: field.select({
    label: "Vertical alignment",
    options: ["flex-start", "center", "flex-end", "stretch"],
    default: ["flex-start"],
    getOptionLabel: (value) =>
      ({
        "flex-start": "Top",
        center: "Center",
        "flex-end": "Bottom",
        stretch: "Stretch",
      })[value],
    when: (ctx) => isFlexLayout(ctx) && ctx.getProp("direction", ["column"]) === "row",
  }),
  columnsCount: createGridColumnsCountField(isGridLayout),
  stretchChildren: field.boolean({
    label: "Stretch to full height",
    when: isGridLayout,
  }),
  link: field.link({
    label: "Link",
    placeholder: "Enter link...",
  }),
} as const satisfies FieldDefinitionsMap;

export type BoxProps = InferPropsFromFieldDefinitions<typeof boxCatalogProps>;

const boxBasePropsSchema = createSchemaFromFields(boxCatalogProps);

export const boxPropsSchema = z.pipe(
  z.pipe(
    z.any(),
    z.transform((input) =>
      input && typeof input === "object" && !Array.isArray(input)
        ? normalizeBoxProps(input as Record<string, unknown>)
        : input,
    ),
  ),
  boxBasePropsSchema,
) as z.ZodMiniType<BoxProps>;

export const { defaultProps: defaultBoxProps } = createSchemaAndDefaultsFromFields(boxCatalogProps);
