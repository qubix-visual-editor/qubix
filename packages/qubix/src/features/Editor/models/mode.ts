import { createEvent, createStore } from "effector";

import { type Mode } from "./deviceModes";

export type { Mode } from "./deviceModes";

export const $mode = createStore<Mode>("desktop");
export const $previewEnabled = createStore(false);

export const previewChanged = createEvent<boolean>();
export const modeChanged = createEvent<Mode>();

function normalizeMode(mode: Mode | "small-desktop" | "mobile-pro"): Mode {
  if (mode === "small-desktop" || mode === "mobile-pro") {
    return mode === "small-desktop" ? "desktop" : "mobile";
  }

  return mode;
}

$mode.on(modeChanged, (_, mode) => normalizeMode(mode as Mode | "small-desktop" | "mobile-pro"));
$previewEnabled.on(previewChanged, (_, state) => state);
