import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QubixProvider } from "./QubixProvider";
import { useQubixModalRuntime } from "./useQubix";

function ModalProbe() {
  const { openedModalId } = useQubixModalRuntime();

  return <div data-testid="opened-modal">{openedModalId ?? ""}</div>;
}

describe("QubixProvider runtime link capture", () => {
  it("opens modal for modal:// links", () => {
    render(
      <QubixProvider data={{}}>
        <a href="modal://contact">Open contact</a>
        <ModalProbe />
      </QubixProvider>,
    );

    fireEvent.click(screen.getByText("Open contact"));

    expect(screen.getByTestId("opened-modal").textContent).toBe("contact");
  });

  it("invokes data.actions for action:// links", () => {
    const addToCart = vi.fn();

    render(
      <QubixProvider data={{ actions: { addToCart } }}>
        <div data-qubix-node-id="cta-1">
          <a href="action://addToCart">Add to cart</a>
        </div>
      </QubixProvider>,
    );

    fireEvent.click(screen.getByText("Add to cart"));

    expect(addToCart).toHaveBeenCalledTimes(1);
    expect(addToCart).toHaveBeenCalledWith(
      expect.objectContaining({
        actionName: "addToCart",
        href: "action://addToCart",
        nodeId: "cta-1",
      }),
    );
  });

  it("forwards modal:// clicks to a controlled opener", () => {
    const openModal = vi.fn();

    render(
      <QubixProvider data={{}} openedModalId={null} openModal={openModal} closeModal={() => {}}>
        <a href="modal://contact">Open contact</a>
        <ModalProbe />
      </QubixProvider>,
    );

    fireEvent.click(screen.getByText("Open contact"));

    expect(openModal).toHaveBeenCalledWith("contact");
    expect(screen.getByTestId("opened-modal").textContent).toBe("");
  });

  it("does not intercept links when previewEnabled is false", () => {
    const addToCart = vi.fn();

    render(
      <QubixProvider data={{ actions: { addToCart } }} previewEnabled={false}>
        <a href="modal://contact">Open contact</a>
        <a href="action://addToCart">Add to cart</a>
        <ModalProbe />
      </QubixProvider>,
    );

    fireEvent.click(screen.getByText("Open contact"));
    fireEvent.click(screen.getByText("Add to cart"));

    expect(screen.getByTestId("opened-modal").textContent).toBe("");
    expect(addToCart).not.toHaveBeenCalled();
  });
});
