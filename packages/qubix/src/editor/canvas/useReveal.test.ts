import { renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { useReveal } from "./useReveal";

import type { Session } from "../api/useSession";

function session(selected: string | undefined, canvasReveal: number) {
  return {
    selected,
    canvasReveal,
    environment: { scope: "page", openedModalId: null },
  } as Session;
}

function mountTarget(id: string) {
  const target = document.createElement("div");

  target.dataset.qubixNodeId = id;
  target.dataset.qubixNodeScope = "page";
  target.style.visibility = "visible";
  target.getBoundingClientRect = () => new DOMRect(0, 0, 120, 40);
  target.getClientRects = () => [{ width: 120, height: 40 }] as unknown as DOMRectList;
  target.scrollIntoView = vi.fn();
  document.body.append(target);

  return target;
}

afterEach(() => {
  document.body.replaceChildren();
});

it("does not scroll the page when a block is selected without a reveal request", () => {
  const target = mountTarget("hero");
  const { rerender } = renderHook(({ value }) => useReveal(value), {
    initialProps: { value: session(undefined, 0) },
  });

  rerender({ value: session("hero", 0) });

  expect(target.scrollIntoView).not.toHaveBeenCalled();
});

it("scrolls the selected block into view after a reveal request", () => {
  const target = mountTarget("hero");
  const { rerender } = renderHook(({ value }) => useReveal(value), {
    initialProps: { value: session("hero", 0) },
  });

  rerender({ value: session("hero", 1) });

  expect(target.scrollIntoView).toHaveBeenCalledWith({ block: "center", inline: "nearest" });
});
