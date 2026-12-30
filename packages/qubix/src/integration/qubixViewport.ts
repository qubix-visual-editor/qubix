export const PREVIEW_DEVICE_ATTR = "data-preview-device";

export const PREVIEW_DEVICE_SELECTOR = `[${PREVIEW_DEVICE_ATTR}]`;

export type PreviewDeviceValue = "desktop" | "mobile";

export function parsePreviewDeviceAttr(value: string | null): PreviewDeviceValue | null {
  if (value === "desktop" || value === "mobile") {
    return value;
  }

  return null;
}

export function getPreviewDeviceFromElement(element: HTMLElement): PreviewDeviceValue | null {
  return parsePreviewDeviceAttr(
    element.closest(PREVIEW_DEVICE_SELECTOR)?.getAttribute(PREVIEW_DEVICE_ATTR) ?? null,
  );
}
