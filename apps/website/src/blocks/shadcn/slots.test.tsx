// @vitest-environment happy-dom
import { Box, defaultBoxProps, QubixProvider } from "@qubix-editor/editor/integration";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { ShadcnAccordionBlock } from "./display/Accordion";
import { ShadcnDialogBlock } from "./overlays/Dialog";
import { ShadcnSheetBlock } from "./overlays/Sheet";
import { ShadcnTabsBlock } from "./display/Tabs";

afterEach(cleanup);

function show(content: React.ReactNode) {
  return render(
    <QubixProvider data={{}} renderQubixNode={() => null}>
      {content}
    </QubixProvider>,
  );
}

const children = [<span key="a">First</span>, <span key="b">Second</span>];
const panels = ["First", "Second"].map((name) => (
  <Box key={name} {...defaultBoxProps} children={[<span key="text">{name}</span>]} />
));

function expectBoxContent(name: string) {
  const box = screen.getByText(name).closest("[data-qubix-drop-parent]");

  expect(box).toBeTruthy();
  expect(
    box?.parentElement?.closest("[data-qubix-drop-parent], [data-qubix-drop-cell]"),
  ).toBeNull();
}

it("lets each open accordion section use its own Box", () => {
  show(
    <ShadcnAccordionBlock type="multiple" panelTitles={["One", "Two"]}>
      {panels}
    </ShadcnAccordionBlock>,
  );
  fireEvent.click(screen.getByText("Two"));
  expectBoxContent("First");
  expectBoxContent("Second");
});

it("renders each Box directly in its Radix tab panel", () => {
  show(
    <ShadcnTabsBlock ariaLabel="Tabs" panelTitles={["One", "Two"]}>
      {panels}
    </ShadcnTabsBlock>,
  );
  expectBoxContent("First");
  fireEvent.mouseDown(screen.getByRole("tab", { name: "Two" }), { button: 0 });
  expect(screen.getByRole("tabpanel").textContent).toContain("Second");
  expectBoxContent("Second");
});

it("keeps one placeholder per empty collection", () => {
  const { container } = show(
    <>
      <ShadcnTabsBlock ariaLabel="Tabs" />
      <ShadcnAccordionBlock type="multiple" />
    </>,
  );

  expect(container.querySelectorAll(".qubix-slot-empty[data-qubix-drop-parent]")).toHaveLength(2);
});

const props = {
  triggerLabel: "Open",
  title: "Title",
  description: "Description",
  openByDefault: true,
};

it.each([
  [
    "Dialog",
    <ShadcnDialogBlock {...props} footerLabel="Close">
      {children}
    </ShadcnDialogBlock>,
  ],
  [
    "Sheet",
    <ShadcnSheetBlock {...props} side="right">
      {children}
    </ShadcnSheetBlock>,
  ],
] as const)("marks %s portal content", (_, content) => {
  const { container } = show(content);
  const child = screen.getByText("First");

  expect(container.contains(child)).toBe(false);
  expect(child.closest("[data-qubix-drop-parent] > [data-qubix-drop-cell]")).toBeTruthy();
});
