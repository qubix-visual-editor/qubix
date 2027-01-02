import { renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { useOverlayPositions } from "./selection";
import { useEditorBackdrop } from "./useEditorBackdrop";

it("isolates the editor, updates portals and restores host state", async () => {
  const host = document.createElement("main");

  host.innerHTML =
    '<header inert></header><aside></aside><section data-qubix-canvas="a"><button></button></section><footer data-qubix-canvas="b"></footer><div data-qubix-embedded-ui="a"></div>';
  document.body.append(host);

  const [header, aside, canvas, other, ui] = Array.from(host.children);
  const clicked = vi.fn();

  host.addEventListener("click", clicked);

  const first = renderHook(() => useEditorBackdrop("a"));
  const rect = new DOMRect(20, 25, 100, 100);

  vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue(rect);

  expect(aside).toHaveAttribute("inert");
  expect(other).toHaveAttribute("inert");
  expect(canvas).not.toHaveAttribute("inert");
  expect(ui).not.toHaveAttribute("inert");
  host.click();
  expect(clicked).not.toHaveBeenCalled();
  host.querySelector("button")!.click();
  expect(clicked).toHaveBeenCalledOnce();

  const second = renderHook(() => useEditorBackdrop("b"));

  expect(other).not.toHaveAttribute("inert");
  second.unmount();
  expect(other).toHaveAttribute("inert");

  const portal = document.createElement("div");

  portal.innerHTML = '<div data-qubix-popover="a"></div>';
  document.body.append(portal);
  vi.spyOn(portal.firstElementChild!, "getBoundingClientRect").mockReturnValue(
    new DOMRect(200, 200, 100, 100),
  );
  await waitFor(() =>
    expect(document.querySelector("mask path")?.getAttribute("d")?.match(/M/g)).toHaveLength(2),
  );
  expect(portal).not.toHaveAttribute("inert");
  portal.replaceChildren();
  await waitFor(() => expect(portal).toHaveAttribute("inert"));
  first.unmount();
  expect(aside).not.toHaveAttribute("inert");
  expect(portal).not.toHaveAttribute("inert");
  expect(header).toHaveAttribute("inert");
  host.remove();
  portal.remove();
});

it("extends visible backdrop cutouts by 16px and ignores empty bounds", async () => {
  const host = document.createElement("main");
  const canvas = document.createElement("section");
  const popup = document.createElement("div");

  canvas.setAttribute("data-qubix-canvas", "a");
  popup.setAttribute("data-qubix-popover", "a");
  host.append(canvas, popup);
  document.body.append(host);
  vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
    left: 20,
    top: 25,
    right: 180,
    bottom: 225,
    width: 160,
    height: 200,
    x: 20,
    y: 25,
    toJSON: () => ({}),
  } as DOMRect);
  vi.spyOn(popup, "getBoundingClientRect").mockReturnValue({
    left: 1000,
    top: 750,
    right: 1040,
    bottom: 780,
    width: 40,
    height: 30,
    x: 1000,
    y: 750,
    toJSON: () => ({}),
  } as DOMRect);

  const { unmount } = renderHook(() => useEditorBackdrop("a"));

  try {
    await waitFor(() =>
      expect(document.querySelector("mask path")?.getAttribute("d")?.trim()).toBe(
        `M4 9H196V241H4Z M984 734H${window.innerWidth}V${window.innerHeight}H984Z`,
      ),
    );
  } finally {
    unmount();
    host.remove();
  }
});

it("does not remeasure the canvas for portal open, scroll or close", async () => {
  const host = document.createElement("main");

  host.innerHTML = `
    <section data-qubix-canvas="a"><div style="visibility:visible" data-qubix-node-id="hero" data-qubix-node-scope="a"></div></section>
    <div data-qubix-embedded-ui="a"><div data-overlay-for="hero" data-selected-frame></div></div>
    <div data-qubix-portals="a"></div>`;
  document.body.append(host);

  const [canvas, root, portals] = Array.from(host.children) as HTMLDivElement[];
  const backdrop = vi.spyOn(canvas, "getBoundingClientRect");
  const selection = vi.spyOn(canvas.firstElementChild!, "getBoundingClientRect");
  const { unmount } = renderHook(() => {
    useEditorBackdrop("a");
    useOverlayPositions("a", { current: root });
  });

  const flush = () =>
    new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

  try {
    await flush();
    expect(backdrop).toHaveBeenCalled();
    expect(selection).toHaveBeenCalled();
    backdrop.mockClear();
    selection.mockClear();

    portals.innerHTML = '<div><div data-qubix-popover="a"><ul></ul></div></div>';
    await flush();

    const list = portals.querySelector("ul")!;

    expect(list.closest("[inert]")).toBeNull();
    list.dispatchEvent(new Event("scroll"));
    list.scrollTop = 42;
    list.dispatchEvent(new Event("scroll"));
    list.dispatchEvent(new Event("scrollend"));
    await flush();
    portals.replaceChildren();
    await flush();

    expect([backdrop.mock.calls.length, selection.mock.calls.length]).toEqual([0, 0]);
    window.dispatchEvent(new Event("scroll"));
    await flush();
    expect(backdrop).toHaveBeenCalled();
    expect(selection).toHaveBeenCalled();
  } finally {
    unmount();
    host.remove();
  }
});
