import { type SetPropOptions } from "@/schema/editorFields";

/**
 * Required fields cannot be deleted — clear resets to the field default.
 * Optional fields (default) keep the clear sentinel so the key can be removed.
 */
export function resolveSetPropWriteValue(value: unknown, options?: SetPropOptions): unknown {
  const isClear = value === undefined || value === null;

  if (isClear && options?.isOptional === false) {
    return options.defaultValue;
  }

  return value;
}
