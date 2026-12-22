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
