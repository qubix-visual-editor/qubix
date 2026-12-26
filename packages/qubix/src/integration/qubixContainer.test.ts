import { describe, expect, it } from "vitest";

import {
  canvasScale,
  deviceFromWidth,
  QUBIX_DESKTOP_MIN_WIDTH,
  readDesktopMinWidth,
  resolveCanvasLayout,
} from "./qubixContainer";

describe("qubix container layout", () => {
  it("uses the desktop layout from 1025px and the mobile layout at 1024px", () => {
    expect(deviceFromWidth(1024)).toBe("mobile");
    expect(deviceFromWidth(1025)).toBe("desktop");
    expect(deviceFromWidth(900, 769)).toBe("desktop");
  });

  it("keeps a published canvas at its natural width", () => {
    expect(resolveCanvasLayout({ availableWidth: 900, containerWidth: 900 })).toMatchObject({
      canvasWidth: 900,
      scale: 1,
      device: "mobile",
    });
  });

  it("scales a desktop preview when the parent is narrower than the desktop threshold", () => {
    const layout = resolveCanvasLayout({
      availableWidth: 900,
      containerWidth: 1025,
      preview: "desktop",
    });

    expect(layout.canvasWidth).toBe(QUBIX_DESKTOP_MIN_WIDTH);
    expect(layout.scale).toBeCloseTo(900 / 1025);
    expect(layout.device).toBe("desktop");
  });

  it("lets a desktop preview fill a wide parent", () => {
    expect(
      resolveCanvasLayout({
        availableWidth: 1100,
        containerWidth: 1100,
        preview: "desktop",
      }),
    ).toMatchObject({ canvasWidth: 1100, scale: 1, device: "desktop" });
  });

  it("caps a mobile preview at 390px and centers it by width", () => {
    expect(
      resolveCanvasLayout({
        availableWidth: 1100,
        containerWidth: 390,
        preview: "mobile",
      }),
    ).toMatchObject({ canvasWidth: 390, scale: 1, device: "mobile" });
  });

  it("reads a custom desktop threshold from the container", () => {
    const host = document.createElement("div");

    host.style.setProperty("--qubix-desktop-min", "769px");
    document.body.append(host);

    expect(readDesktopMinWidth(host)).toBe(769);
    expect(deviceFromWidth(800, readDesktopMinWidth(host))).toBe("desktop");
    host.remove();
  });

  it("reads visual scale from the named container", () => {
    const host = document.createElement("div");

    host.setAttribute("data-qubix-container", "");
    Object.defineProperty(host, "offsetWidth", { value: 1025 });
    host.getBoundingClientRect = () => new DOMRect(0, 0, 900, 400);
    document.body.append(host);

    expect(canvasScale(host)).toBeCloseTo(900 / 1025);
    host.remove();
  });
});
