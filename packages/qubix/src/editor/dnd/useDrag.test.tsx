import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { useDrag } from "./useDrag";

import type { Session } from "../api/useSession";
import type { PointerEvent as ReactPointerEvent } from "react";

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

it("keeps the drag when switching from the focused catalog card to the tree", () => {
  const commit = vi.fn(() => true);
  const selectBlock = vi.fn();
  const selectIds = vi.fn();
  const session = {
    environment: {
      scope: "local",
      resolvedCatalog: [],
      pageConfig: { blocks: [{ id: "a" }, { id: "b" }] },
    },
    commit,
    selectBlock,
    selectIds,
  } as unknown as Session;
  const { result } = renderHook(() => useDrag(session));
  const card = document.createElement("button");
  document.body.append(card);
  card.focus();
  const start = {
    button: 0,
    pointerId: 1,
    isPrimary: true,
    clientX: 0,
    clientY: 0,
  } as ReactPointerEvent;
  const point = { pointerId: 1, clientX: 50, clientY: 90 };

  act(() => result.current.start(start, { type: "layer", id: "a", ids: ["a"] }, "A"));
  act(() => window.dispatchEvent(new PointerEvent("pointermove", point)));
  card.blur();
  card.remove();

  const panel = document.createElement("div");
  panel.dataset.qubixEmbeddedUi = "local";
  panel.innerHTML = '<div style="visibility:visible" data-layer-row data-qubix-node-id="b"></div>';
  document.body.append(panel);
  const row = panel.firstElementChild!;
  vi.spyOn(document, "elementFromPoint").mockReturnValue(row);
  vi.spyOn(row, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 100));
  act(() => window.dispatchEvent(new PointerEvent("pointerup", point)));

  expect(commit).toHaveBeenCalledTimes(1);
  expect(selectIds).toHaveBeenCalledWith(["a"], "a");
});

it("cancels the queued frame and ignores pointerup after Escape", () => {
  const commit = vi.fn();
  const session = { commit } as unknown as Session;
  const cancelFrame = vi.spyOn(window, "cancelAnimationFrame");
  const { result } = renderHook(() => useDrag(session));
  const start = {
    button: 0,
    isPrimary: true,
    pointerId: 1,
    clientX: 0,
    clientY: 0,
  } as ReactPointerEvent;
  act(() => result.current.start(start, { type: "component", componentType: "text" }, "Text"));
  const point = { pointerId: 1, clientX: 90, clientY: 90 };
  act(() => {
    window.dispatchEvent(new PointerEvent("pointermove", point));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    window.dispatchEvent(new PointerEvent("pointerup", point));
  });
  expect(cancelFrame).toHaveBeenCalledOnce();
  expect(commit).not.toHaveBeenCalled();
});

it.each([true, false])(
  "clears a stale canvas gap before drop (last move painted: %s)",
  (paintMove) => {
    const commit = vi.fn(() => true);
    const session = {
      environment: {
        scope: "local",
        resolvedCatalog: [],
        pageConfig: {
          blocks: [
            { id: "first", children: [] },
            { id: "second", children: [] },
          ],
        },
        createBlock: () => ({ id: "new" }),
      },
      commit,
      selectBlock: vi.fn(),
    } as unknown as Session;
    const { result } = renderHook(() => useDrag(session));
    document.body.innerHTML = ["first", "second"]
      .map(
        (id) =>
          `<div data-qubix-node-id="${id}" data-qubix-node-scope="local"><div id="${id}" data-qubix-drop-parent data-qubix-layout="column"></div></div>`,
      )
      .join("");
    const first = document.getElementById("first")!;
    const second = document.getElementById("second")!;
    vi.spyOn(document, "elementFromPoint").mockImplementation((x) => {
      if (x === 50) return first;

      // The old gap pushes the second box below the pointer.
      return first.querySelector("[data-drop-gap]") ? document.body : second;
    });
    let paint: FrameRequestCallback | undefined;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      paint = cb;
      return 1;
    });
    const start = {
      button: 0,
      isPrimary: true,
      pointerId: 1,
      clientX: 0,
      clientY: 0,
    } as ReactPointerEvent;
    act(() => result.current.start(start, { type: "component", componentType: "text" }, "Text"));
    act(() =>
      window.dispatchEvent(
        new PointerEvent("pointermove", { pointerId: 1, clientX: 50, clientY: 100 }),
      ),
    );
    act(() => paint?.(0));
    expect(first.querySelector("[data-drop-gap]")).toBeTruthy();

    if (paintMove) {
      act(() =>
        window.dispatchEvent(
          new PointerEvent("pointermove", {
            pointerId: 1,
            clientX: 90,
            clientY: 100,
          }),
        ),
      );
      act(() => paint?.(1));
    }

    act(() =>
      window.dispatchEvent(
        new PointerEvent("pointerup", { pointerId: 1, clientX: 90, clientY: 100 }),
      ),
    );
    expect(commit).toHaveBeenCalledWith({
      blocks: [
        { id: "first", children: [] },
        { id: "second", children: [{ id: "new" }] },
      ],
    });
  },
);
