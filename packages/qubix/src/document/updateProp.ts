import { type DeviceTuple } from "@/validation";

type QubixMode = "desktop" | "mobile";

/**
 * Updates a value in a tuple based on mode:
 * - `desktop` → updates the first element,
 * - `mobile` → updates the second element.
 *
 * If the tuple is not set or empty, a new one is created:
 * - for desktop — `[value]`,
 * - for mobile — `[value, value]`.
 */
function isPerDeviceTuple<T>(prop: DeviceTuple<T>): prop is readonly [T | null, T | null] {
  return prop.length === 2;
}

export function updateProp<T>(
  prop: DeviceTuple<T> | undefined,
  mode: QubixMode,
  value: T | null,
): DeviceTuple<T> {
  const isDesktop = mode === "desktop";

  if (!prop || prop.length === 0) {
    return isDesktop ? [value] : [value, value];
  }

  if (!isPerDeviceTuple(prop)) {
    return isDesktop ? [value] : [prop[0], value];
  }

  return isDesktop ? [value, prop[1]] : [prop[0], value];
}

/**
 * Clears a value in a tuple for the given mode.
 * - per-device `[desktop, mobile]` → set current mode slot to `null`
 * - shared / empty / both-null → `undefined` (delete the key)
 */
export function clearPropForMode<T>(
  prop: DeviceTuple<T> | undefined,
  mode: QubixMode,
): DeviceTuple<T> | undefined {
  if (!prop || !isPerDeviceTuple(prop)) {
    return undefined;
  }

  const next: readonly [T | null, T | null] =
    mode === "desktop" ? [null, prop[1]] : [prop[0], null];

  if (next[0] == null && next[1] == null) {
    return undefined;
  }

  return next;
}
