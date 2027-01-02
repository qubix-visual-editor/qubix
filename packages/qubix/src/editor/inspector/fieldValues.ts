import { editDeviceValue } from "../../document/responsive";
import { getSchemaShape, isZodOptionalSchema } from "../../document/schema/schemaIntrospection";
import { resolveSetPropWriteValue } from "../../document/schema/setPropWriteValue";
import { getValueForMode } from "../../integration/utils";
import { isDeviceTuple } from "../../validation";

import { readFieldMetadata } from "./fieldMetadata";

import type { EditorFieldMetadata } from "../../schema/editorFields";

export type Values = Record<string, unknown>;

function tupleValue(current: unknown, value: unknown, mode: "desktop" | "mobile") {
  const tuple = isDeviceTuple(current) ? current : undefined;

  return editDeviceValue(tuple, mode, value);
}

export function fieldValues(
  schema: unknown,
  values: Values,
  mode: "desktop" | "mobile",
  write: (key: string, value: unknown) => void,
) {
  const shape = getSchemaShape(schema);
  const fields = Object.entries(shape).map(([name, definition]) => {
    const field = readFieldMetadata(definition);

    return {
      name,
      definition,
      field:
        field?.type === "link" ? { ...field, isOptional: isZodOptionalSchema(definition) } : field,
    };
  });

  function resolve(value: unknown, responsive?: boolean) {
    return responsive && Array.isArray(value) ? getValueForMode(value, mode) : value;
  }

  function getProp(key: string, fallback?: unknown, options?: { responsive?: boolean }) {
    const responsive = options?.responsive ?? isResponsive(readFieldMetadata(shape[key]));

    return resolve(values[key], responsive) ?? resolve(fallback, responsive);
  }

  function setProp(
    key: string,
    next: unknown,
    options?: { responsive?: boolean; defaultValue?: unknown; isOptional?: boolean },
  ) {
    const value = resolveSetPropWriteValue(next, options);

    write(key, options?.responsive ? tupleValue(values[key], value, mode) : value);
  }

  function bind(name: string, field: EditorFieldMetadata) {
    const responsive = isResponsive(field);
    const fallback = "defaultValue" in field ? field.defaultValue : undefined;
    const defaultValue = resolve(fallback, responsive);

    return {
      value: resolve(values[name], responsive) ?? defaultValue,
      setValue: (next: unknown) =>
        setProp(name, next, {
          responsive,
          defaultValue,
          isOptional: isZodOptionalSchema(shape[name]),
        }),
    };
  }

  return { fields, values, mode, getProp, setProp, bind };
}

export type FieldAccess = ReturnType<typeof fieldValues>;

function isResponsive(field?: EditorFieldMetadata) {
  return !!field && "deviceTuple" in field && !!field.deviceTuple;
}

export function listDefaults(schema: unknown) {
  const defaults: Values = {};

  let hasFields = false;

  for (const [key, definition] of Object.entries(getSchemaShape(schema))) {
    const field = readFieldMetadata(definition);

    if (field) hasFields = true;

    defaults[key] = field && "defaultValue" in field ? field.defaultValue : undefined;
  }

  return hasFields ? () => structuredClone(defaults) : undefined;
}
