import { t } from "@qubix-editor/locale";

export const DEVICE_MODES = [
  {
    key: "mobile",
    width: 375,
  },
  {
    key: "desktop",
    width: 1200,
  },
] as const;

export type Mode = (typeof DEVICE_MODES)[number]["key"];

export function getDeviceModeLabel(mode: Mode): string {
  switch (mode) {
    case "mobile":
      return t("device.mobile");
    case "desktop":
      return t("device.desktop");
  }
}
