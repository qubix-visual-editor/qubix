import * as z from "zod/mini";

import { deviceTupleSchema } from "./commonSchemas";

export const sizes = ["cover", "contain", "auto", "tile"] as const;

export const positions = [
  "top left",
  "top center",
  "top right",
  "center left",
  "center",
  "center right",
  "bottom left",
  "bottom center",
  "bottom right",
] as const;

export const repeats = ["no-repeat", "repeat", "repeat-x", "repeat-y", "space", "round"] as const;

export const borders = [
  "solid",
  "dashed",
  "dotted",
  "double",
  "none",
  "groove",
  "ridge",
  "inset",
  "outset",
] as const;

export const overflows = ["visible", "hidden", "clip", "scroll", "auto"] as const;

const field = <T extends z.core.$ZodType>(schema: T) => z.optional(deviceTupleSchema(schema));
const lengthField = field(z.number().check(z.gte(0)));
const stringField = field(z.string());

export const qubixStylesSchema = z.object({
  backgroundColor: stringField,
  background: stringField,
  backgroundImage: stringField,
  backgroundSize: field(z.enum(sizes)),
  backgroundPosition: field(z.enum(positions)),
  backgroundRepeat: field(z.enum(repeats)),
  backgroundTileSize: lengthField,

  borderWidth: lengthField,
  borderTopWidth: lengthField,
  borderRightWidth: lengthField,
  borderBottomWidth: lengthField,
  borderLeftWidth: lengthField,
  borderStyle: field(z.enum(borders)),
  borderColor: stringField,

  borderRadius: lengthField,
  borderTopLeftRadius: lengthField,
  borderTopRightRadius: lengthField,
  borderBottomRightRadius: lengthField,
  borderBottomLeftRadius: lengthField,

  opacity: field(z.number().check(z.gte(0), z.lte(1))),
  boxShadow: stringField,
  overflow: field(z.enum(overflows)),
});

export type QubixStyles = z.infer<typeof qubixStylesSchema>;

export type DeviceStyles = {
  [K in keyof QubixStyles]?: NonNullable<NonNullable<QubixStyles[K]>[number]>;
};
