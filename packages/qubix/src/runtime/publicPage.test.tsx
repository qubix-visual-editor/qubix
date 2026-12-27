import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { useQubixModalRuntime } from "../integration/useQubix";

import { defineBlock, defineCatalog } from "./blockCatalog";
import { createQubix } from "./createQubix";

const loadProvider = vi.hoisted(() => vi.fn());

vi.mock("../editor/QubixEditorProvider", async (importOriginal) => {
  loadProvider();

  return importOriginal();
});

function Promo() {
  const { openModal } = useQubixModalRuntime();

  return <button onClick={() => openModal("promo")}>Promo</button>;
}

const catalog = defineCatalog([
  defineBlock({ type: "promo", name: "Promo", props: {}, component: Promo }),
]);

it("keeps the public canvas and open modal when the editor becomes available", async () => {
  const loadEditorOptions = vi.fn(async () => ({}));

  const qubix = createQubix({
    catalog,
    loadEditorOptions,
    renderModal: ({ isOpen }) => (isOpen ? <input aria-label="Coupon" /> : null),
  });

  const config = {
    version: "1.0.0",
    blocks: [qubix.createBlock("promo")],
    modals: { promo: { title: "Coupon", blocks: [] } },
  };

  const view = render(<qubix.Page config={config} />);

  const canvas = view.container.querySelector("[data-qubix-container]");

  expect(canvas).toBeTruthy();
  expect(canvas?.hasAttribute("data-editor-editing")).toBe(false);
  fireEvent.click(screen.getByText("Promo"));

  const input = screen.getByLabelText("Coupon");

  fireEvent.change(input, { target: { value: "spring" } });
  view.rerender(
    <qubix.Page config={config} onChange={vi.fn()}>
      <span>Other child</span>
      <qubix.Editor />
    </qubix.Page>,
  );

  expect(screen.getByText("Other child")).toBeTruthy();
  expect(loadProvider).not.toHaveBeenCalled();
  expect(loadEditorOptions).not.toHaveBeenCalled();

  fireEvent.click(screen.getByText("Open editor"));

  const close = await screen.findByRole("button", { name: /^close$/i }, { timeout: 5000 });

  expect(loadProvider).toHaveBeenCalledTimes(1);
  expect(loadEditorOptions).toHaveBeenCalledTimes(1);
  expect(view.container.querySelector("[data-editor-editing]")).toBe(canvas);
  expect(screen.getByDisplayValue("spring")).toBe(input);

  fireEvent.click(close);
  expect(view.container.querySelector("[data-qubix-container]")).toBe(canvas);
  expect(screen.getByDisplayValue("spring")).toBe(input);

  view.rerender(<qubix.Page config={config} />);
  expect(screen.queryByText("Open editor")).toBeNull();
  expect(screen.getByDisplayValue("spring")).toBe(input);
});
