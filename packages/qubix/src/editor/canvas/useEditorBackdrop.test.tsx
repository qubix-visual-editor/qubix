import { renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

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
