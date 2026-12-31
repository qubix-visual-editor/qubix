import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { QubixProvider } from "./QubixProvider";
import { QubixSlotPanels } from "./QubixSlotPanel";
import { RenderBlockChildren } from "./RenderBlockChildren";

import type { QubixNode } from "../validation";

it("maps first and preserves block identity across reorder", () => {
  const blocks = ["a", "b"].map((id) => ({
    id,
    type: "text",
    layout: {},
    props: {},
  })) as QubixNode[];

  const view = (nodes: QubixNode[]) => (
    <QubixProvider data={{}} renderQubixNode={(node) => <span>{node.id}</span>}>
      <RenderBlockChildren
        children={nodes}
        dropCells
        getCellProps={(index) => ({ className: "tile", style: { order: index } })}
        mapChild={(child) => <strong>{child}</strong>}
      />
    </QubixProvider>
  );
  const { container, rerender } = render(view(blocks));
  const cell = screen.getByText("a").closest("[data-qubix-drop-cell]");

  expect(cell?.firstElementChild?.tagName).toBe("STRONG");
  expect(container.querySelectorAll(".tile")).toHaveLength(2);
  rerender(view([...blocks].reverse()));
  expect(container.querySelector("[data-qubix-drop-cell]:last-child")).toBe(cell);
  expect(cell).toHaveStyle({ order: "1" });
});

it("keeps the original React key and makes wrappers opt in", () => {
  const nodes = [<span key="a">A</span>, <span key="b">B</span>];

  const view = (children: React.ReactNode[], dropCells = false) => (
    <QubixProvider data={{}} renderQubixNode={() => null}>
      <RenderBlockChildren children={children} dropCells={dropCells} />
    </QubixProvider>
  );
  const { container, rerender } = render(view(nodes));

  expect(container.querySelector("[data-qubix-drop-cell]")).toBeNull();
  rerender(view(nodes, true));

  const first = container.querySelector("[data-qubix-drop-cell]");

  rerender(view([...nodes].reverse(), true));
  expect(container.querySelector("[data-qubix-drop-cell]:last-child")).toBe(first);
});

it("resolves stale keys, unmounts inactive panels by default and handles no tabs", () => {
  const items = ["a", "b"].map((key) => ({ key, content: key }));
  const { container, rerender } = render(
    <QubixSlotPanels
      items={items}
      activeKey="gone"
      getPanelProps={({ key }) => ({ id: key, "aria-labelledby": "tab-" + key })}
    />,
  );

  expect(screen.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", "tab-a");
  expect(screen.queryByText("b")).toBeNull();
  rerender(<QubixSlotPanels items={[]} activeKey="a" />);
  expect(container.querySelector(".qubix-slot-empty")).toBeTruthy();
  expect(screen.queryByRole("tabpanel")).toBeNull();
});
