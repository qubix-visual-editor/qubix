import { isImageAspectValue } from "@/schema";
import { isDeviceTuple, type QubixLayout, type DeviceTuple, type DeviceLayout } from "@/validation";

export { generateId } from "../shared/ids";

import { getValueForMode } from "../document/deviceValue";

export { getValueForMode };

/**
 * Reads a boolean prop that may be stored as a plain boolean or a device tuple.
 */
export function getOptionalBooleanForMode(
  value: boolean | DeviceTuple<boolean> | readonly (boolean | null)[] | undefined,
  mode: "desktop" | "mobile",
): boolean | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (isDeviceTuple<boolean>(value)) {
    return getValueForMode(value, mode);
  }

  return undefined;
}

export function resolveDeviceFields<
  TSource extends Record<string, unknown>,
  TResolved extends Record<string, unknown>,
>(
  source: TSource | undefined,
  keys: readonly (keyof TResolved & keyof TSource)[],
  mode: "desktop" | "mobile",
): TResolved {
  const result: Partial<TResolved> = {};

  if (!source) {
    return result as TResolved;
  }

  for (const key of keys) {
    const tuple = source[key];

    if (tuple === undefined) {
      continue;
    }

    const resolved = getValueForMode(tuple as DeviceTuple<unknown>, mode);

    if (resolved !== undefined) {
      (result as Record<string, unknown>)[key as string] = resolved;
    }
  }

  return result as TResolved;
}

const LAYOUT_KEYS: (keyof DeviceLayout)[] = [
  "alignment",
  "paddingTop",
  "paddingBottom",
  "paddingLeft",
  "paddingRight",
  "maxWidth",
  "height",
  "hidden",
];

/**
 * Builds a flat DeviceLayout for the given mode from a layout object with tuple fields.
 */
export function getLayoutForMode(
  layout: QubixLayout | undefined,
  mode: "desktop" | "mobile",
): DeviceLayout {
  return resolveDeviceFields<QubixLayout, DeviceLayout>(layout, LAYOUT_KEYS, mode);
}

export function resolveImagePropForMode(
  url: unknown,
  mode: "desktop" | "mobile",
): { imageUrl: string; aspectStr: string | undefined } {
  const modeValue = Array.isArray(url) && url.length <= 2 ? getValueForMode(url, mode) : url;
  const imageUrl =
    typeof modeValue === "string" ? modeValue : isImageAspectValue(modeValue) ? modeValue.url : "";
  const aspectStr = isImageAspectValue(modeValue) ? modeValue.aspect : undefined;

  return { imageUrl, aspectStr };
}
