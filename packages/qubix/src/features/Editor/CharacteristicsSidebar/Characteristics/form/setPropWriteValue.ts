import { type SetPropOptions } from "../types";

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

/**
 * Apply a nested record write with the same clear policy as top-level setProp:
 * required clear → defaultValue; optional clear → delete the key.
 */
export function applyNestedRecordPropWrite(
  record: Record<string, unknown>,
  key: string,
  value: unknown,
  options?: SetPropOptions,
): Record<string, unknown> {
  const writeValue = resolveSetPropWriteValue(value, options);
  const next = { ...record };
  const isClear = writeValue === undefined || writeValue === null;

  if (isClear) {
    delete next[key];
  } else {
    next[key] = writeValue;
  }

  return next;
}
