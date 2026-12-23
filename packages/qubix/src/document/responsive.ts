import { clearPropForMode, updateProp } from "./updateProp";

import type { DeviceTuple } from "@/validation";

// A single slot is shared. Mobile edits must not populate a missing desktop value.
export function editDeviceValue<T>(
  current: DeviceTuple<T> | undefined,
  mode: "desktop" | "mobile",
  value: T | null | undefined,
) {
  if (mode === "mobile") {
    const desktop = current?.[0] ?? null;

    if (value == null) {
      return desktop === null ? undefined : [desktop];
    }

    return [desktop, value];
  }

  if (value == null) {
    const next = clearPropForMode(current, mode);

    return next ? [...next] : undefined;
  }

  return [...updateProp(current, mode, value)];
}
