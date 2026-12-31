// @vitest-environment happy-dom
import { QubixProvider } from "@qubix-editor/editor/integration";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { CompositionShowcaseSection } from "./CompositionShowcase";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("copies the exact displayed source on both composition tabs", () => {
  const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);

  render(
    <QubixProvider data={{}}>
      <CompositionShowcaseSection label="Composition" title="Tabs" description="Demo" />
    </QubixProvider>,
  );

  for (const [file, fragment] of [
    ["catalog.tsx", 'name: "Tabs"'],
    ["Tabs.tsx", "useSlotItems(children,"],
  ]) {
    fireEvent.click(screen.getByRole("tab", { name: file }));

    const text = screen.getByRole("tabpanel").querySelector("code")?.textContent;

    expect(text).toContain(fragment);
    expect(text).toContain('from "@qubix-editor/editor/');
    fireEvent.click(screen.getByRole("button", { name: "Copy code" }));
    expect(write).toHaveBeenLastCalledWith(text);
  }
});
