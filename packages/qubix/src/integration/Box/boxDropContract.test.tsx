import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QubixProvider } from "../QubixProvider";

import { Box } from "./Box";
import { defaultBoxProps } from "./types";

function renderBox(props: Partial<typeof defaultBoxProps> = {}) {
  return render(
    <QubixProvider data={{}} renderQubixNode={() => null}>
      <Box layout={{ alignment: "left" }} {...defaultBoxProps} {...props}>
        {[<div key="child" data-qubix-node-id="child" data-qubix-node-scope="local" />]}
      </Box>
    </QubixProvider>,
  );
}

describe("Box drop contract", () => {
  it("marks column, row and grid containers as drop parents and wraps children in drop cells", () => {
    const column = renderBox();

    expect(column.container.querySelector("[data-qubix-drop-parent]")).toHaveAttribute(
      "data-qubix-layout",
      "column",
    );
    expect(column.container.querySelector("[data-qubix-drop-cell]")).toBeTruthy();
    column.unmount();

    const row = renderBox({ direction: ["row"] });

    expect(row.container.querySelector("[data-qubix-drop-parent]")).toHaveAttribute(
      "data-qubix-layout",
      "row",
    );
    expect(row.container.querySelector("[data-qubix-drop-cell]")).toBeTruthy();
    row.unmount();

    const grid = renderBox({ layoutType: ["grid"] });

    expect(grid.container.querySelector("[data-qubix-drop-parent]")).toHaveAttribute(
      "data-qubix-layout",
      "grid",
    );
    expect(grid.container.querySelector("[data-qubix-drop-cell]")).toBeTruthy();
  });
});
