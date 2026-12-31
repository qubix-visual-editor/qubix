// @vitest-environment happy-dom
import { QubixProvider } from "@qubix-editor/editor/integration";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Tabs } from "./Tabs";

it("keeps inactive panels mounted and provides an empty drop target after the last removal", () => {
  const view = (children: React.ReactNode[]) => (
    <QubixProvider data={{}} renderQubixNode={() => null}>
      <Tabs ariaLabel="Tabs">{children}</Tabs>
    </QubixProvider>
  );
  const { container, rerender } = render(
    view([<span key="a">First</span>, <span key="b">Second</span>]),
  );

  fireEvent.click(screen.getAllByRole("tab")[1]);
  expect(screen.getByText("First").closest("[hidden]")).toBeTruthy();
  expect(screen.getByRole("tabpanel").textContent).toBe("Second");
  rerender(view([]));
  expect(container.querySelector(".qubix-slot-empty[data-qubix-drop-parent]")).toBeTruthy();
});
