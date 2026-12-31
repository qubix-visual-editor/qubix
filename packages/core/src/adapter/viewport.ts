import { readDesktopMinWidth, resolveCanvasLayout } from "@qubix-editor/core/integration";

import type { Device } from "./types.js";

export function observeViewport(
  root: HTMLElement,
  preview: () => Device | undefined,
  update: (mode: Device) => void,
) {
  const measure = () => {
    const device = preview();

    if (!root?.parentElement) return;

    const width = root.parentElement.clientWidth;

    if (!width) return;

    const layout = resolveCanvasLayout({
      availableWidth: width,
      containerWidth: width,
      preview: device,
      desktopMin: readDesktopMinWidth(root),
    });

    root.style.width = device ? layout.canvasWidth + "px" : "100%";
    root.style.transform = layout.scale < 1 ? "scale(" + layout.scale + ")" : "";
    root.style.transformOrigin = "top left";
    root.parentElement.style.height =
      layout.scale < 1 ? root.offsetHeight * layout.scale + "px" : "";

    update(layout.device);
  };
  const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);

  if (root.parentElement) observer?.observe(root.parentElement);

  observer?.observe(root);

  return { measure, disconnect: () => observer?.disconnect() };
}
