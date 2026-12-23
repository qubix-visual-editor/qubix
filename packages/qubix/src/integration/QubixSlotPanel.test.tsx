import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QubixSlotPanel } from "./QubixSlotPanel";

describe("QubixSlotPanel", () => {
  it("marks only the placeholder when empty", () => {
    const { container } = render(<QubixSlotPanel />);
    const panel = container.querySelector('[role="tabpanel"]');

    expect(panel).not.toHaveAttribute("data-qubix-drop-parent");
    expect(panel?.querySelector(".qubix-slot-empty")).toHaveAttribute("data-qubix-drop-parent");
  });

  it("keeps inactive panels mounted when asked", () => {
    const { container } = render(
      <QubixSlotPanel active={false} keepMounted>
        <div>Tab body</div>
      </QubixSlotPanel>,
    );
    const panel = container.querySelector('[role="tabpanel"]');

    expect(panel).toHaveAttribute("hidden");
    expect(panel).toHaveTextContent("Tab body");
    expect(panel?.firstElementChild).toHaveTextContent("Tab body");
    expect(container.querySelector("[data-qubix-drop-parent], [data-qubix-drop-cell]")).toBeNull();
  });
});
