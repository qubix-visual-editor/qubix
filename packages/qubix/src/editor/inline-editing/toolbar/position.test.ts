import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { useRichTextFormatToolbarPosition } from "../useRichTextFormatToolbarPosition";

import { toolbarPosition } from "./position";

const layout = {
  toolbarWidth: 200,
  toolbarHeight: 40,
  leftChromeWidth: 220,
  rightChromeWidth: 120,
  viewportWidth: 1000,
  viewportHeight: 600,
};

it("keeps the toolbar between editor panels and flips near the top", () => {
  expect(toolbarPosition(new DOMRect(10, 4, 50, 16), layout)).toMatchObject({
    left: 328,
    top: 28,
    openPanelsUpward: true,
  });
  expect(toolbarPosition(new DOMRect(950, 100, 20, 16), layout)).toMatchObject({
    left: 772,
    top: 52,
    openPanelsUpward: false,
  });
});

it("delays a selection move but follows scroll immediately and cancels the last frame", () => {
  let tick: FrameRequestCallback;

  const frame = vi.spyOn(window, "requestAnimationFrame").mockImplementation((fn) => {
    tick = fn;

    return 17;
  });
  const cancel = vi.spyOn(window, "cancelAnimationFrame");

  let selection = new DOMRect(200, 200, 20, 16);

  const getSelectionClientRect = () => selection;
  const { result, unmount } = renderHook(() =>
    useRichTextFormatToolbarPosition({ active: true, getSelectionClientRect }),
  );

  try {
    result.current.toolbarRef.current = document.createElement("div");
    act(() => tick(0));

    const initial = result.current.position;

    selection = new DOMRect(300, 200, 20, 16);
    act(() => tick(20));
    expect(result.current.position).toBe(initial);
    act(() => tick(201));
    expect(result.current.position?.animate).toBe(true);
    act(() => tick(217));
    expect(result.current.position?.left).toBe(310);
    selection = new DOMRect(350, 200, 20, 16);
    window.dispatchEvent(new Event("scroll"));
    act(() => tick(performance.now()));
    expect(result.current.position).toMatchObject({ left: 360, animate: false });
    unmount();
    expect(cancel).toHaveBeenCalledWith(17);
  } finally {
    frame.mockRestore();
    cancel.mockRestore();
  }
});
