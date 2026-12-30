import { useLayoutEffect, useState, type RefObject } from "react";

import {
  readDesktopMinWidth,
  resolveCanvasLayout,
  type CanvasLayout,
  type CanvasPreview,
} from "./qubixContainer";

const INITIAL_LAYOUT: CanvasLayout = {
  availableWidth: 0,
  canvasWidth: 0,
  scale: 1,
  device: "desktop",
};

export function useQubixCanvasLayout({
  viewportRef,
  containerRef,
  preview,
  fallbackDevice,
}: {
  viewportRef: RefObject<HTMLDivElement | null>;
  containerRef: RefObject<HTMLDivElement | null>;
  preview?: CanvasPreview;
  fallbackDevice: CanvasLayout["device"];
}) {
  const [layout, setLayout] = useState<CanvasLayout>({
    ...INITIAL_LAYOUT,
    device: fallbackDevice,
  });
  const [contentHeight, setContentHeight] = useState(0);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const container = containerRef.current;

    if (!viewport || !container) {
      return;
    }

    const measure = () => {
      const availableWidth = viewport.clientWidth;
      const containerWidth = container.offsetWidth;
      const next = resolveCanvasLayout({
        availableWidth,
        containerWidth,
        preview,
        desktopMin: readDesktopMinWidth(container),
      });

      setLayout((current) =>
        current.availableWidth === next.availableWidth &&
        current.canvasWidth === next.canvasWidth &&
        current.scale === next.scale &&
        current.device === next.device
          ? current
          : next.canvasWidth > 0 || next.availableWidth > 0
            ? next
            : { ...next, device: fallbackDevice },
      );
      setContentHeight(next.scale < 1 ? container.offsetHeight : 0);
    };

    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);

      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);

    observer.observe(viewport);
    observer.observe(container);
    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [containerRef, fallbackDevice, preview, viewportRef]);

  return { layout, contentHeight };
}
