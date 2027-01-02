import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { nudgeOverlays, overlayRect, targetRect, useOverlayPositions } from "./selection";

function box(parent: HTMLElement, x: number, width: number) {
  const element = document.createElement("div");

  element.style.visibility = "visible";
  element.getBoundingClientRect = () => new DOMRect(x, 30, width, 100);
  parent.append(element);

  return element;
}

function block(width = 1600) {
  const target = document.createElement("div");

  document.body.append(target);
  target.style.display = "contents";
  target.dataset.overlayMaxWidth = "1000";

  const root = box(target, 10, width);

  return { target, root };
}

describe("canvas overlay bounds", () => {
  afterEach(() => document.body.replaceChildren());
  it.each([
    [10, 350],
    [310, 1000],
    [1260, 350],
  ])("tracks a container at %i with width %i without shrinking drop targets", (x, width) => {
    const { target, root } = block();
    const container = box(root, x, width);

    container.style.setProperty("--qubix-overlay-container", "1");

    const observed: Element[] = [];

    expect(overlayRect(target, observed)).toMatchObject({ left: x, width });
    expect(observed).toEqual([root, container]);
    expect(targetRect(target)).toMatchObject({ left: 10, width: 1600 });
  });

  it.each([
    ["left", 10],
    ["center", 310],
    ["right", 610],
  ] as const)("limits custom blocks aligned %s", (alignment, left) => {
    const { target, root } = block();

    target.dataset.overlayAlignment = alignment;

    const nested = box(root, 1, 200);

    nested.dataset.qubixNodeId = "child";
    nested.dataset.qubixNodeScope = "editor";
    box(nested, 1, 150).style.setProperty("--qubix-overlay-container", "1");
    expect(overlayRect(target, [])).toMatchObject({ left, width: 1000 });
  });

  it("includes the mobile hero root padding on all four sides", () => {
    const { target, root } = block(390);

    delete target.dataset.overlayMaxWidth;
    root.style.padding = "24px 16px 64px";
    root.getBoundingClientRect = () => new DOMRect(10, 30, 390, 940.53);

    const container = box(root, 26, 358);

    container.style.setProperty("--qubix-overlay-container", "1");
    container.getBoundingClientRect = () => new DOMRect(26, 54, 358, 852.53);

    expect(overlayRect(target, [])).toMatchObject({
      left: 10,
      top: 30,
      width: 390,
      height: 940.53,
    });
  });

  it("adds only root padding to a narrow container and respects the width limit", () => {
    const { target, root } = block();

    target.dataset.overlayAlignment = "center";
    root.style.padding = "0px 24px 0px 8px";

    const container = box(root, 602, 400);

    container.style.setProperty("--qubix-overlay-container", "1");
    container.style.padding = "12px";

    expect(overlayRect(target, [])).toMatchObject({ left: 594, width: 432 });
    target.dataset.overlayMaxWidth = "400";
    expect(overlayRect(target, [])).toMatchObject({ left: 610, width: 400 });
  });

  it("uses the Rich Text block bounds instead of its fit-content text width", () => {
    const target = document.createElement("div");
    const root = box(target, 10, 600);
    const container = box(root, 30, 100);

    target.style.display = "contents";
    root.dataset.qubixRoot = "";
    root.dataset.type = "richText";
    root.style.paddingInline = "20px";
    container.style.setProperty("--qubix-overlay-container", "1");
    document.body.append(target);

    expect(overlayRect(target, [])).toMatchObject({ left: 10, width: 600 });
  });

  it("preserves narrower layouts and unrestricted blocks", () => {
    expect(overlayRect(block(390).target, [])?.width).toBe(390);

    const { target } = block();

    delete target.dataset.overlayMaxWidth;
    expect(overlayRect(target, [])?.width).toBe(1600);
  });

  it("converts local padding and max width into screen units when the canvas is scaled", () => {
    const host = document.createElement("div");

    host.setAttribute("data-qubix-container", "");
    Object.defineProperty(host, "offsetWidth", { value: 1000 });
    host.getBoundingClientRect = () => new DOMRect(0, 0, 500, 400);
    document.body.append(host);

    const { target, root } = block();

    host.append(target);
    target.dataset.overlayAlignment = "center";
    root.style.padding = "0px 24px 0px 8px";
    root.getBoundingClientRect = () => new DOMRect(10, 30, 800, 100);

    const container = box(root, 602, 200);

    container.style.setProperty("--qubix-overlay-container", "1");
    container.getBoundingClientRect = () => new DOMRect(301, 30, 200, 100);

    expect(overlayRect(target, [])).toMatchObject({ left: 297, width: 216 });
    target.dataset.overlayMaxWidth = "400";
    expect(overlayRect(target, [])).toMatchObject({ width: 200 });
  });
});

describe("overlay scroll sync", () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("shifts frames with the scroll delta before the next measure", () => {
    const root = document.createElement("div");
    const frame = document.createElement("div");

    frame.dataset.overlayFor = "hero";
    root.append(frame);
    document.body.append(root);

    const target = document.createElement("div");

    let top = 80;

    target.dataset.qubixNodeId = "hero";
    target.dataset.qubixNodeScope = "page";
    target.style.visibility = "visible";
    target.getBoundingClientRect = () => new DOMRect(10, top, 120, 40);
    document.body.append(target);

    vi.stubGlobal("scrollY", 0);
    vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 1);

    const { unmount } = renderHook(() => useOverlayPositions("page", { current: root }));

    expect(frame.style.transform).toBe("translate(10px,80px)");

    vi.stubGlobal("scrollY", 30);
    top = 50;
    window.dispatchEvent(new Event("scroll"));

    expect(frame.style.transform).toBe("translate(10px,50px)");

    unmount();
  });

  it("tracks selected bounds independently on each scroll frame before scrollend", async () => {
    const root = document.createElement("div");

    root.dataset.qubixEmbeddedUi = "page";
    root.innerHTML =
      '<div data-selected-frame data-overlay-for="a"></div><div data-selected-extra data-overlay-for="b"></div>';
    document.body.append(root);

    const [frame, extra] = Array.from(root.querySelectorAll("div"));
    const sticky = box(document.body, 10, 100);
    const moving = box(document.body, 20, 100);

    Object.assign(sticky.dataset, { qubixNodeId: "a", qubixNodeScope: "page" });
    Object.assign(moving.dataset, { qubixNodeId: "b", qubixNodeScope: "page" });
    vi.stubGlobal("scrollY", 100);

    const { unmount } = renderHook(() => useOverlayPositions("page", { current: root }));
    const measure = vi.spyOn(moving, "getBoundingClientRect");

    const scroll = async (top: number) => {
      vi.stubGlobal("scrollY", 130 - top);
      measure.mockReturnValue(new DOMRect(20, top, 100, 100));
      window.dispatchEvent(new Event("scroll"));
      await new Promise((resolve) => requestAnimationFrame(resolve));
    };

    window.dispatchEvent(new Event("scroll"));
    await scroll(12.5);
    expect(measure).toHaveBeenCalledTimes(1);
    expect(frame.style.transform).toBe("translate(10px,30px)");
    expect(extra.style.transform).toBe("translate(20px,12.5px)");
    await scroll(-110);
    expect(extra.style.visibility).toBe("hidden");
    await scroll(55);
    expect(extra.style.visibility).toBe("visible");
    expect(extra.style.transform).toBe("translate(20px,55px)");
    window.dispatchEvent(new Event("scrollend"));
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(extra.style.transform).toBe("translate(20px,55px)");
    unmount();
  });

  it("keeps the selection still while a sibling container scrolls", async () => {
    const root = document.createElement("div");
    const sibling = document.createElement("div");
    const frame = document.createElement("div");

    frame.dataset.selectedFrame = "";
    frame.dataset.overlayFor = "a";
    root.append(frame);
    document.body.append(root, sibling);

    const target = box(document.body, 10, 100);

    Object.assign(target.dataset, { qubixNodeId: "a", qubixNodeScope: "page" });

    const { unmount } = renderHook(() => useOverlayPositions("page", { current: root }));

    sibling.dispatchEvent(new Event("scroll"));
    sibling.scrollTop = 90;
    sibling.dispatchEvent(new Event("scroll"));
    expect(frame.style.transform).toBe("translate(10px,30px)");
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(frame.style.transform).toBe("translate(10px,30px)");
    unmount();
  });

  it("ignores phone panel mutations when placing overlays", async () => {
    const ui = document.createElement("div");
    const panel = document.createElement("aside");
    const root = document.createElement("div");
    const frame = document.createElement("div");
    const target = document.createElement("div");

    ui.dataset.qubixEmbeddedUi = "page";
    panel.dataset.panel = "";
    frame.dataset.overlayFor = "hero";
    root.append(frame);
    ui.append(root, panel);
    target.dataset.qubixNodeId = "hero";
    target.dataset.qubixNodeScope = "page";
    target.style.visibility = "visible";
    target.getBoundingClientRect = () => new DOMRect(10, 80, 120, 40);
    document.body.append(ui, target);

    const { unmount } = renderHook(() => useOverlayPositions("page", { current: root }));

    let measures = 0;

    target.getBoundingClientRect = () => {
      measures += 1;

      return new DOMRect(10, 80, 120, 40);
    };

    panel.append(document.createElement("input"));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    expect(measures).toBe(0);

    unmount();
  });

  it("keeps observing other badges during inline edits", async () => {
    const root = document.createElement("div");

    root.innerHTML =
      '<div data-selected-frame data-overlay-for="a"></div><div data-overlay-for="b"></div>';
    document.body.append(root);

    const selected = box(document.body, 0, 100);
    const other = box(document.body, 0, 100);

    Object.assign(selected.dataset, { qubixNodeId: "a", qubixNodeScope: "page" });
    Object.assign(other.dataset, { qubixNodeId: "b", qubixNodeScope: "page" });
    selected.setAttribute("contenteditable", "true");

    const disconnect = vi.spyOn(ResizeObserver.prototype, "disconnect");
    const { unmount } = renderHook(() => useOverlayPositions("page", { current: root }));

    disconnect.mockClear();

    const measure = vi.spyOn(selected, "getBoundingClientRect");

    selected.textContent = "changed";
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    expect(measure).toHaveBeenCalled();
    expect(disconnect).not.toHaveBeenCalled();
    unmount();
  });

  it("nudges unselected overlays by the same delta", () => {
    const root = document.createElement("div");

    root.innerHTML =
      '<div data-overlay-for="a" style="transform: translate(4px,20px)"></div><div data-overlay-for="b" style="transform: translate(8px,60px)"></div>';
    nudgeOverlays(root, 0, 15);

    expect((root.children[0] as HTMLElement).style.transform).toBe("translate(4px,5px)");
    expect((root.children[1] as HTMLElement).style.transform).toBe("translate(8px,45px)");
  });
});
