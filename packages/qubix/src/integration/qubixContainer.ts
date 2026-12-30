import type { QubixDevice } from "./deviceContext";

export const QUBIX_CONTAINER_NAME = "qubix";

export const QUBIX_CONTAINER_ATTR = "data-qubix-container";

export const QUBIX_VIEWPORT_ATTR = "data-qubix-viewport";

export const QUBIX_DESKTOP_MIN_WIDTH = 1025;

export const QUBIX_MOBILE_PREVIEW_WIDTH = 390;

export const QUBIX_DESKTOP_MIN_VAR = "--qubix-desktop-min";

export function deviceFromWidth(width: number, desktopMin = QUBIX_DESKTOP_MIN_WIDTH): QubixDevice {
  return width >= desktopMin ? "desktop" : "mobile";
}

export function readDesktopMinWidth(element: HTMLElement | null): number {
  if (!element || typeof getComputedStyle === "undefined") {
    return QUBIX_DESKTOP_MIN_WIDTH;
  }

  const raw = getComputedStyle(element).getPropertyValue(QUBIX_DESKTOP_MIN_VAR).trim();
  const parsed = Number.parseFloat(raw);

  return parsed > 0 ? parsed : QUBIX_DESKTOP_MIN_WIDTH;
}

export function canvasScale(element: Element | null): number {
  const host =
    element instanceof HTMLElement && element.hasAttribute(QUBIX_CONTAINER_ATTR)
      ? element
      : element?.closest<HTMLElement>(`[${QUBIX_CONTAINER_ATTR}]`);

  if (!host?.offsetWidth) {
    return 1;
  }

  const visual = host.getBoundingClientRect().width;

  return visual > 0 ? visual / host.offsetWidth : 1;
}

export type CanvasPreview = QubixDevice;

export type CanvasLayout = {
  availableWidth: number;
  canvasWidth: number;
  scale: number;
  device: QubixDevice;
};

export function resolveCanvasLayout({
  availableWidth,
  containerWidth,
  preview,
  desktopMin = QUBIX_DESKTOP_MIN_WIDTH,
}: {
  availableWidth: number;
  containerWidth: number;
  preview?: CanvasPreview;
  desktopMin?: number;
}): CanvasLayout {
  const measuredWidth = containerWidth > 0 ? containerWidth : availableWidth;
  const device = measuredWidth > 0 ? deviceFromWidth(measuredWidth, desktopMin) : "desktop";

  if (!preview || availableWidth <= 0) {
    return {
      availableWidth,
      canvasWidth: measuredWidth,
      scale: 1,
      device: measuredWidth > 0 ? device : "desktop",
    };
  }

  if (preview === "mobile") {
    const canvasWidth = Math.min(QUBIX_MOBILE_PREVIEW_WIDTH, availableWidth);

    return {
      availableWidth,
      canvasWidth,
      scale: 1,
      device: deviceFromWidth(canvasWidth, desktopMin),
    };
  }

  const canvasWidth = Math.max(availableWidth, desktopMin);
  const scale = Math.min(1, availableWidth / canvasWidth);

  return {
    availableWidth,
    canvasWidth,
    scale,
    device: deviceFromWidth(canvasWidth, desktopMin),
  };
}
