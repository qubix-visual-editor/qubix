import type { DeviceTuple } from "../validation";

/**
 * Returns the value from a device tuple for the given mode.
 * `[]` — unset; `[T | null]` — shared; `[T | null, T | null]` — per-device.
 * A null slot is unset and is returned as `undefined`.
 *
 * @param value - Device tuple (empty, shared, or per-device)
 * @param mode - Device mode: "desktop" | "mobile"
 * @returns Value for the given mode, or `undefined` when the tuple or slot is empty
 */
export function getValueForMode<T>(
  value: DeviceTuple<T> | readonly (T | null)[] | (T | null)[],
  mode: "desktop" | "mobile",
): T | undefined {
  if (!Array.isArray(value) || value.length === 0) {
    return undefined;
  }

  const slot = mode === "mobile" && value.length === 2 ? value[1] : value[0];

  return slot ?? undefined;
}
