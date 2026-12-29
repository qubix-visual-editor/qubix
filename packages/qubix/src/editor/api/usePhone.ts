import { useSyncExternalStore } from "react";

// Preview changes the page layout, never the editor controls. Use the screen's
// short edge so the keyboard, split windows and rotation don't switch layouts.
const query = "(pointer: coarse) and ((max-device-width: 599px) or (max-device-height: 599px))";

function subscribe(notify: () => void) {
  const media = window.matchMedia?.(query);

  media?.addEventListener?.("change", notify);

  return () => media?.removeEventListener?.("change", notify);
}

function snapshot() {
  return typeof window !== "undefined" && !!window.matchMedia?.(query).matches;
}

export function usePhone() {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}
