import * as z from "zod/mini";

import type { EditorFieldMetadata } from "../schema/editorFieldTypes";

type Limits = { min?: number; max?: number };

export type Field = {
  label?: string;
  description?: string;
  control?: EditorFieldMetadata["type"];
  accept?: string[];
  optional?: boolean;
  applyDefault?: boolean;
  nullable?: boolean;
  default?: unknown;
  responsive?: boolean;
} & (
  | { type: "unknown" | "boolean" }
  | ({ type: "string" | "number" } & Limits)
  | ({ type: "array"; items: Field } & Limits)
  | { type: "enum"; options: readonly unknown[] }
  | { type: "object"; fields: Record<string, Field> }
  | { type: "union"; variants: Field[] }
);

// Reduce Zod definitions to data. Never ship refinements, transforms or executable factories.
export function describe(schema: z.core.$ZodType, partial: () => void, depth = 0): Field {
  if (depth > 16) {
    partial();

    return { type: "unknown" };
  }

  const def = schema._zod.def as z.core.$ZodTypes["_zod"]["def"];

  const child = (item: z.core.$ZodType) => describe(item, partial, depth + 1);
  const { minimum, maximum, minimumLength, maximumLength } = schema._zod.bag;
  const min = minimum ?? minimumLength;
  const max = maximum ?? maximumLength;
  const limits = {
    ...(typeof min === "number" && { min }),
    ...(typeof max === "number" && { max }),
  };

  if (
    def.checks?.some(
      (check) =>
        !["min_length", "max_length", "greater_than", "less_than"].includes(check._zod.def.check),
    )
  ) {
    partial();
  }

  switch (def.type) {
    case "default":
      return { ...child(def.innerType), default: def.defaultValue, applyDefault: true };
    case "optional":
      return { ...child(def.innerType), optional: true };
    case "nullable":
      return { ...child(def.innerType), nullable: true };
    case "literal":
      return { type: "enum", options: def.values };
    case "enum":
      return { type: "enum", options: Object.values(def.entries) };
    case "union": {
      const variants = def.options.map(child);

      if (
        variants.every((v) => v.type === "enum") &&
        variants.every((v) => !v.nullable && !v.optional)
      ) {
        return { type: "enum", options: variants.flatMap((v) => v.options) };
      }

      return { type: "union", variants };
    }

    case "array":
      return { type: "array", items: child(def.element), ...limits };
    case "object":
      return {
        type: "object",
        fields: Object.fromEntries(Object.entries(def.shape).map(([key, v]) => [key, child(v)])),
      };
    case "string":
    case "boolean":
    case "number":
      return { type: def.type, ...limits };
    default:
      partial();

      return { type: "unknown" };
  }
}

export function restoreFields(fields: Record<string, Field>) {
  // Preserve data belonging to custom project schemas when another block is edited.
  return z.looseObject(
    Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, restore(value)])),
  );
}

function restore(field: Field): z.ZodMiniType {
  let schema: z.ZodMiniType;

  switch (field.type) {
    case "string":
    case "array": {
      let base = field.type === "array" ? z.array(restore(field.items)) : z.string();

      if (field.min !== undefined) {
        base = base.check(z.minLength(field.min));
      }

      if (field.max !== undefined) {
        base = base.check(z.maxLength(field.max));
      }

      schema = base;

      break;
    }

    case "number": {
      let value = z.number();

      if (field.min !== undefined) {
        value = value.check(z.gte(field.min));
      }

      if (field.max !== undefined) {
        value = value.check(z.lte(field.max));
      }

      schema = value;

      break;
    }

    case "boolean":
      schema = z.boolean();

      break;
    case "enum":
      schema = z.literal(field.options as (string | number | boolean | null)[]);

      break;
    case "union":
      schema = z.union(field.variants.map(restore));

      break;
    case "object":
      schema = restoreFields(field.fields);

      break;
    case "unknown":
      schema = z.unknown();

      break;
    default:
      throw new Error("Unsupported catalog field");
  }

  if (field.nullable) {
    schema = z.nullable(schema);
  }

  if (field.optional) {
    schema = z.optional(schema);
  }

  if (field.applyDefault && field.default !== undefined && !field.optional) {
    schema = z._default(schema, field.default);
  }

  return schema;
}
