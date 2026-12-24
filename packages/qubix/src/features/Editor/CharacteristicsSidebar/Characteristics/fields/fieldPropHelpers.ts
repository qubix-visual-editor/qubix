import { type SetPropOptions } from "../types";

export function parseInputValue(
  field: {
    inputType?: "text" | "number";
    parse?: (raw: string) => unknown;
  },
  raw: string,
): unknown {
  if (field.parse) return field.parse(raw);
  if (field.inputType !== "number") return raw;

  const value = raw === "" ? 1 : Number(raw);
  return Number.isNaN(value) ? undefined : value;
}

export function getPropOptions(field: { responsive?: boolean }) {
  return field.responsive ? { responsive: field.responsive } : undefined;
}

export function getSetPropOptions(field: {
  responsive?: boolean;
  defaultValue?: unknown;
  isOptional?: boolean;
}): SetPropOptions {
  return {
    responsive: field.responsive,
    defaultValue: field.defaultValue,
    isOptional: field.isOptional ?? true,
  };
}
