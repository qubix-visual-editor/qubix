import { renderHook } from "@testing-library/react";
import { type ReactNode } from "react";
import { expect, it, vi } from "vitest";

import { QubixProvider } from "./QubixProvider";
import { resolveLabeledSlotItems } from "./slotChildren";
import { useSlotItems } from "./useSlotItems";

import type { QubixNode } from "@/validation";

const renderNode = vi.fn((block: QubixNode) => block.id);

function wrapper({ children }: { children: ReactNode }) {
  return (
    <QubixProvider data={{}} device="mobile" renderQubixNode={renderNode}>
      {children}
    </QubixProvider>
  );
}

it("renders plain slides with stable block keys and the current device", () => {
  const slides = [
    { id: "a", type: "box", layerTitle: "Intro" },
    { id: "b", type: "box" },
  ] as QubixNode[];
  const { result, rerender } = renderHook((children) => useSlotItems(children), {
    wrapper,
    initialProps: slides,
  });

  expect(result.current).toStrictEqual([
    { key: "a", content: "a" },
    { key: "b", content: "b" },
  ]);
  expect(renderNode).toHaveBeenCalledWith(slides[0], { mode: "mobile" });
  rerender([...slides].reverse());
  expect(result.current.map((item) => item.key)).toEqual(["b", "a"]);
  rerender([]);
  expect(result.current).toEqual([]);
});

it("keeps React keys and only generates labels on request", () => {
  const slides = [<div key="one" />, <div key="two" />];
  const { result } = renderHook(
    () => ({
      plain: useSlotItems(slides),
      labeled: useSlotItems(slides, { titleOverrides: ["Intro"], titleFallbackPrefix: "Tab" }),
    }),
    { wrapper },
  );

  expect(result.current.plain[0]).toStrictEqual({ key: "one", content: slides[0] });
  expect(result.current.labeled.map((item) => item.title)).toEqual(["Intro", "Tab 2"]);
});

it("renders each block once and keeps explicit, layer and fallback titles in order", () => {
  const children = [
    { id: "a", type: "box", layerTitle: "Original" },
    { id: "b", type: "box", layerTitle: "Details" },
    { id: "c", type: "box" },
  ] as QubixNode[];
  const render = vi.fn((block: QubixNode) => block.id);
  const items = resolveLabeledSlotItems({
    children,
    device: "desktop",
    renderQubixNode: render,
    titleOverrides: ["Intro"],
    titleFallbackPrefix: "Tab",
  });

  expect(render).toHaveBeenCalledTimes(3);
  expect(items.map((item) => item.title)).toEqual(["Intro", "Details", "Tab 3"]);
});
