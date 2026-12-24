import * as z from "zod/mini";

/**
 * Device tuple schema: empty, shared, or per-device values.
 * `[]` — cleared, `[T | null]` — shared, `[T | null, T | null]` — desktop/mobile.
 * Nullability of slots is applied under the hood.
 */
export const deviceTupleSchema = <T extends z.core.$ZodType>(schema: T) =>
  z.array(z.nullable(schema)).check(z.maxLength(2));

export const linkSchema = z.object({
  href: z.string(),
  isNewTab: z.optional(z.boolean()),
});

export const layoutSchema = z.enum(["left", "center", "right"]);
export const textAlignSchema = z.enum(["left", "center", "right", "justify"]);

export const BASE_GAP_VALUES = [
  "0",
  "2",
  "4",
  "8",
  "16",
  "24",
  "32",
  "48",
  "56",
  "64",
  "72",
  "80",
  "88",
  "96",
  "104",
  "112",
  "120",
] as const;

export const GRID_COLUMNS_COUNT_VALUES = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
] as const;

// Schema for flat single-device layout (return value of getLayoutForMode, component props)
export const deviceLayoutSchema = z.object({
  alignment: z._default(z.optional(layoutSchema), "left"),
  paddingTop: z.optional(z.string()),
  paddingBottom: z.optional(z.string()),
  paddingLeft: z.optional(z.string()),
  paddingRight: z.optional(z.string()),
  maxWidth: z.optional(z.nullable(z.number())),
  height: z.optional(z.nullable(z.number())),
  hidden: z.optional(z.boolean()),
});

// Layout as an object with device-tuple fields (like props)
export const qubixLayoutSchema = z.object({
  alignment: z.optional(deviceTupleSchema(layoutSchema)),
  paddingTop: z.optional(deviceTupleSchema(z.string())),
  paddingBottom: z.optional(deviceTupleSchema(z.string())),
  paddingLeft: z.optional(deviceTupleSchema(z.string())),
  paddingRight: z.optional(deviceTupleSchema(z.string())),
  maxWidth: z.optional(deviceTupleSchema(z.number())),
  height: z.optional(deviceTupleSchema(z.number())),
  hidden: z.optional(deviceTupleSchema(z.boolean())),
});

export const idSchema = z._default(
  z.optional(z.string().check(z.minLength(1))),
  () => `id_${Math.random().toString(16).slice(2)}`,
);

export const attrSchema = z.array(
  z.object({
    key: z.string(),
    value: z.string(),
  }),
);
