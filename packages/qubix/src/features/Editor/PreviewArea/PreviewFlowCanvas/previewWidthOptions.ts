import { t } from "@qubix-editor/locale";

import { DEFAULT_MODAL_WIDTH, MODAL_WIDTH_VALUES, type ModalWidth } from "@/validation";

import { type Mode } from "../../models/deviceModes";

import modalSizeStyles from "./previewWidthOptions.module.scss";

export { DEFAULT_MODAL_WIDTH, MODAL_WIDTH_VALUES };
export type { ModalWidth };

export const MODAL_MOBILE_PREVIEW_WIDTH = 400;

export const PREVIEW_WIDTH_OPTIONS = {
  mobile: [{ width: 375 }, { width: 430 }, { width: 480 }],
  desktop: [{ width: 1024 }, { width: 1144 }, { width: 1200 }],
} as const;

export const DEFAULT_PREVIEW_WIDTHS = {
  mobile: 375,
  desktop: 1200,
} as const satisfies Record<Mode, number>;

const PREVIEW_WIDTH_LABEL_KEYS = {
  375: "preview.width.iphoneSe375",
  430: "preview.width.iphone15ProMax430",
  480: "preview.width.galaxyS24480",
  1024: "preview.width.desktop1024",
  1144: "preview.width.desktop1144",
  1200: "preview.width.desktop1200",
} as const;

const PREVIEW_MODAL_SIZE_BY_WIDTH: Record<number, string> = {
  375: modalSizeStyles.width375,
  430: modalSizeStyles.width430,
  480: modalSizeStyles.width480,
  400: modalSizeStyles.width400,
  600: modalSizeStyles.width600,
  800: modalSizeStyles.width800,
  1024: modalSizeStyles.width1024,
  1144: modalSizeStyles.width1144,
  1200: modalSizeStyles.width1200,
};

const FALLBACK_MODAL_SIZE_CLASS = PREVIEW_MODAL_SIZE_BY_WIDTH[DEFAULT_MODAL_WIDTH];

export function getPreviewWidthLabel(mode: Mode, width: number): string {
  const labelKey = PREVIEW_WIDTH_LABEL_KEYS[width as keyof typeof PREVIEW_WIDTH_LABEL_KEYS];

  if (labelKey) {
    return t(labelKey);
  }

  return t("preview.width.fallback", { mode, width });
}

export function getPreviewWidthOptions(mode: Mode): Array<{ width: number; label: string }> {
  return PREVIEW_WIDTH_OPTIONS[mode].map(({ width }) => ({
    width,
    label: getPreviewWidthLabel(mode, width),
  }));
}

export function getPreviewNodeShellWidth(mode: Mode): number {
  return Math.max(...PREVIEW_WIDTH_OPTIONS[mode].map((option) => option.width));
}

export function getModalPreviewContentWidth(mode: Mode, modalWidth: ModalWidth): number {
  return mode === "mobile" ? MODAL_MOBILE_PREVIEW_WIDTH : modalWidth;
}

export function getModalPreviewShellWidth(mode: Mode, modalWidth: ModalWidth): number {
  return getModalPreviewContentWidth(mode, modalWidth);
}

export function getPreviewModalSizeClass(width: number): string {
  return PREVIEW_MODAL_SIZE_BY_WIDTH[width] ?? FALLBACK_MODAL_SIZE_CLASS;
}

export function getPreviewModalOverlaySizeClass(mode: Mode, modalWidth: ModalWidth): string {
  if (mode === "mobile") {
    return modalSizeStyles.widthFull;
  }

  return getPreviewModalSizeClass(modalWidth);
}
