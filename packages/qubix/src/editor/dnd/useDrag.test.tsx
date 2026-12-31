import { act, render, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import * as dropPosition from "../core/commands/dropPosition";
import { createCoreSession } from "../core/createEditorCore";

import { useDrag } from "./useDrag";

import type { Session } from "../api/useSession";
import type { PointerEvent as ReactPointerEvent } from "react";

function withCore(session: Session, onChange: () => void) {
  const { core } = createCoreSession(
    {
      ...session.environment,
      resolvedCatalog: [{ type: "text" }],
      validateConfig: (data) => ({ success: true, data: { version: "1", modals: {}, ...data } }),
      onChange,
    },
    vi.fn(),
  );

  return { ...session, api: { ...session.api, core } };
}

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

    selectBlock,
    selectIds,
  } as unknown as Session;
  const { result } = renderHook(() => useDrag(withCore(session, commit)));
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
  const session = {} as unknown as Session;
  const cancelFrame = vi.spyOn(window, "cancelAnimationFrame");
  const { result } = renderHook(() => useDrag(withCore(session, commit)));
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

      selectBlock: vi.fn(),
    } as unknown as Session;
    const { result } = renderHook(() => useDrag(withCore(session, commit)));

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
      version: "1",
      modals: {},
      blocks: [
        { id: "first", children: [] },
        { id: "second", children: [{ id: "new" }] },
      ],
    });
  },
);

it("moves only the overlay within a slot and refreshes the drop when visible children change", () => {
  const commit = vi.fn(() => true);
  const session = {
    environment: {
      scope: "local",
      resolvedCatalog: [],
      pageConfig: { blocks: [{ id: "box", children: [{ id: "a" }, { id: "b" }] }] },
      createBlock: () => ({ id: "new" }),
    },

    selectBlock: vi.fn(),
  } as unknown as Session;
  const rendered = vi.fn();

  function Editor() {
    const drag = useDrag(withCore(session, commit));

    rendered(drag.dragging);

    return (
      <>
        <button
          onPointerDown={(e) => drag.start(e, { type: "component", componentType: "text" }, "Text")}
        >
          Start
        </button>
        {drag.overlay}
      </>
    );
  }

  document.body.innerHTML = `<div data-qubix-node-id="box" data-qubix-node-scope="local">
    <div data-qubix-drop-parent data-qubix-layout="column">
      <div data-qubix-drop-cell data-qubix-node-scope="local" data-qubix-node-id="a"></div>
      <div data-qubix-drop-cell data-qubix-node-scope="local" data-qubix-node-id="b"></div>
    </div></div>`;

  const parent = document.querySelector<HTMLElement>("[data-qubix-drop-parent]")!;
  const point = vi.spyOn(document, "elementFromPoint").mockReturnValue(parent);
  const insert = vi.spyOn(parent, "insertBefore");
  const prepare = vi.spyOn(dropPosition, "prepareDrop");

  let frame: FrameRequestCallback;

  vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
    frame = cb;

    return 1;
  });

  const { getByRole, container } = render(<Editor />);

  const pointer = (type: string, clientX: number) =>
    new PointerEvent(type, { bubbles: true, isPrimary: true, pointerId: 1, clientX, clientY: 100 });

  act(() => {
    getByRole("button").dispatchEvent(pointer("pointerdown", 0));
  });

  const move = (x: number) =>
    act(() => {
      window.dispatchEvent(pointer("pointermove", x));
      frame(0);
    });

  move(50);
  rendered.mockClear();
  move(51);
  expect(rendered).not.toHaveBeenCalled();
  expect(container.querySelector("span")?.parentElement?.style.transform).toBe(
    "translate3d(65px, 26px, 0)",
  );
  expect(insert).toHaveBeenCalledOnce();
  expect(prepare).toHaveBeenCalledOnce();
  expect(point).toHaveBeenCalledTimes(2);

  parent.children[1].setAttribute("hidden", "");
  point.mockReturnValue(parent.querySelector("[data-drop-gap]"));
  move(52);
  expect(prepare).toHaveBeenCalledTimes(2);
  act(() => {
    window.dispatchEvent(pointer("pointerup", 52));
  });
  expect(commit).toHaveBeenCalledWith({
    version: "1",
    modals: {},
    blocks: [{ id: "box", children: [{ id: "a" }, { id: "new" }, { id: "b" }] }],
  });
  expect(rendered).toHaveBeenLastCalledWith(false);
  expect(parent.querySelector("[data-drop-gap]")).toBeNull();
});

it("rejects a phone layer drag released over the canvas", () => {
  const commit = vi.fn(() => true);
  const session = {
    phone: true,
    environment: {
      scope: "local",
      pageConfig: { blocks: [{ id: "a" }, { id: "b", children: [] }] },
      resolvedCatalog: [],
    },
    selectIds: vi.fn(),
  } as unknown as Session;
  const { result } = renderHook(() => useDrag(withCore(session, commit)));

  document.body.innerHTML =
    '<div data-qubix-node-id="b" data-qubix-node-scope="local"><div data-qubix-drop-parent data-qubix-layout="column"></div></div>';

  const box = document.querySelector("[data-qubix-drop-parent]")!;

  vi.spyOn(document, "elementFromPoint").mockReturnValue(box);
  vi.spyOn(box, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 100));

  const point = { pointerId: 1, clientX: 50, clientY: 50 };

  act(() => {
    result.current.start(
      { button: 0, pointerId: 1, isPrimary: true, clientX: 0, clientY: 0 } as ReactPointerEvent,
      { type: "layer", id: "a", ids: ["a"] },
      "A",
    );
    window.dispatchEvent(new PointerEvent("pointermove", point));
    window.dispatchEvent(new PointerEvent("pointerup", point));
  });
  expect(commit).not.toHaveBeenCalled();
});
