import type { QubixDevice } from "./QubixDeviceProvider";

export function responsiveClass(
  mode: QubixDevice,
  classes: { base?: string; mobile?: string; desktop?: string },
): string {
  return `${classes.base} ${mode === "mobile" ? classes.mobile : classes.desktop}`;
}
