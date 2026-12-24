import { describe, expect, it } from "vitest";

import {
  DEFAULT_MODAL_WIDTH,
  getModalPreviewContentWidth,
  getModalPreviewShellWidth,
  getPreviewModalOverlaySizeClass,
  getPreviewModalSizeClass,
  MODAL_MOBILE_PREVIEW_WIDTH,
} from "./previewWidthOptions";
import modalSizeStyles from "./previewWidthOptions.module.scss";

describe("modal preview width helpers", () => {
  it("uses modal width on desktop and fixed 400 on mobile", () => {
    expect(getModalPreviewContentWidth("desktop", 800)).toBe(800);
    expect(getModalPreviewContentWidth("mobile", 800)).toBe(MODAL_MOBILE_PREVIEW_WIDTH);
    expect(getModalPreviewShellWidth("desktop", 600)).toBe(600);
    expect(getModalPreviewShellWidth("mobile", 600)).toBe(MODAL_MOBILE_PREVIEW_WIDTH);
  });

  it("maps overlay size class by mode", () => {
    expect(getPreviewModalOverlaySizeClass("desktop", 400)).toBe(modalSizeStyles.width400);
    expect(getPreviewModalOverlaySizeClass("desktop", 600)).toBe(modalSizeStyles.width600);
    expect(getPreviewModalOverlaySizeClass("desktop", 800)).toBe(modalSizeStyles.width800);
    expect(getPreviewModalOverlaySizeClass("mobile", DEFAULT_MODAL_WIDTH)).toBe(
      modalSizeStyles.widthFull,
    );
  });

  it("falls back to default modal size class for unknown widths", () => {
    expect(getPreviewModalSizeClass(999)).toBe(modalSizeStyles.width600);
  });
});
