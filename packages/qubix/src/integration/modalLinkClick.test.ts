import { describe, expect, it, vi } from "vitest";

import { captureRuntimeLinkClickFromEvent, handleRuntimeLinkClick } from "./modalLinkClick";

function createClickEvent(target: Element) {
  return {
    target,
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
  };
}

function mockAlert() {
  const alertMock = vi.fn();

  Object.defineProperty(window, "alert", {
    value: alertMock,
    writable: true,
    configurable: true,
  });

  return alertMock;
}

function createLink(href: string) {
  const anchor = document.createElement("a");

  anchor.href = href;
  anchor.textContent = "Link";
  document.body.appendChild(anchor);

  return anchor;
}

function createLinkInNode(href: string, nodeId: string) {
  const nodeWrapper = document.createElement("div");

  nodeWrapper.setAttribute("data-qubix-node-id", nodeId);
  const anchor = document.createElement("a");

  anchor.href = href;
  anchor.textContent = "Link";
  nodeWrapper.appendChild(anchor);
  document.body.appendChild(nodeWrapper);

  return { nodeWrapper, anchor };
}

describe("handleRuntimeLinkClick", () => {
  it("opens modal for modal:// href in preview mode", () => {
    const openModal = vi.fn();
    const event = createClickEvent(document.createElement("a"));

    const handled = handleRuntimeLinkClick({
      event,
      href: "modal://promo",
      openModal,
      actions: undefined,
      resolveNodeById: undefined,
      previewEnabled: true,
    });

    expect(handled).toBe(true);
    expect(openModal).toHaveBeenCalledWith("promo");
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
  });

  it("runs action for action:// href in preview mode", () => {
    const runAction = vi.fn();
    const event = createClickEvent(document.createElement("a"));
    const alertMock = mockAlert();

    const handled = handleRuntimeLinkClick({
      event,
      href: "action://openModal",
      openModal: undefined,
      actions: { openModal: runAction },
      resolveNodeById: undefined,
      previewEnabled: true,
    });

    expect(handled).toBe(true);
    expect(runAction).toHaveBeenCalledTimes(1);
    expect(alertMock).not.toHaveBeenCalled();
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
  });

  it("does nothing when action is missing", () => {
    const event = createClickEvent(document.createElement("a"));
    const alertMock = mockAlert();

    const handled = handleRuntimeLinkClick({
      event,
      href: "action://openModal",
      openModal: undefined,
      actions: {},
      resolveNodeById: undefined,
      previewEnabled: true,
    });

    expect(handled).toBe(false);
    expect(alertMock).not.toHaveBeenCalled();
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });

  it("does nothing for unsupported links", () => {
    const event = createClickEvent(document.createElement("a"));

    const handled = handleRuntimeLinkClick({
      event,
      href: "https://example.com",
      openModal: undefined,
      actions: {},
      resolveNodeById: undefined,
      previewEnabled: true,
    });

    expect(handled).toBe(false);
    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  it("does nothing when preview is disabled", () => {
    const openModal = vi.fn();
    const runAction = vi.fn();
    const event = createClickEvent(document.createElement("a"));
    const alertMock = mockAlert();

    const handled = handleRuntimeLinkClick({
      event,
      href: "modal://promo",
      openModal,
      actions: { promoAction: runAction },
      resolveNodeById: undefined,
      previewEnabled: false,
    });

    expect(handled).toBe(false);
    expect(openModal).not.toHaveBeenCalled();
    expect(runAction).not.toHaveBeenCalled();
    expect(alertMock).not.toHaveBeenCalled();
    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  it("alerts in editor checker mode when __QUBIX__ marker is present", () => {
    const runAction = vi.fn();
    const event = createClickEvent(document.createElement("a"));
    const alertMock = mockAlert();

    const handled = handleRuntimeLinkClick({
      event,
      href: "action://openModal",
      openModal: undefined,
      actions: { openModal: runAction, __QUBIX__: () => undefined },
      resolveNodeById: undefined,
      previewEnabled: true,
    });

    expect(handled).toBe(true);
    expect(runAction).not.toHaveBeenCalled();
    expect(alertMock).toHaveBeenCalledWith("actionName: openModal");
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
  });
});

describe("captureRuntimeLinkClickFromEvent", () => {
  it("opens modal when clicking a modal link", () => {
    const anchor = createLink("modal://promo");
    const openModal = vi.fn();
    const event = createClickEvent(anchor);

    const handled = captureRuntimeLinkClickFromEvent(event, {
      openModal,
      actions: undefined,
      resolveNodeById: undefined,
      previewEnabled: true,
    });

    expect(handled).toBe(true);
    expect(openModal).toHaveBeenCalledWith("promo");
    anchor.remove();
  });

  it("opens modal when clicking a child inside the link", () => {
    const anchor = createLink("modal://promo");
    const span = document.createElement("span");

    span.textContent = "Label";
    anchor.appendChild(span);

    const openModal = vi.fn();
    const event = createClickEvent(span);

    const handled = captureRuntimeLinkClickFromEvent(event, {
      openModal,
      actions: undefined,
      resolveNodeById: undefined,
      previewEnabled: true,
    });

    expect(handled).toBe(true);
    expect(openModal).toHaveBeenCalledWith("promo");
    anchor.remove();
  });

  it("ignores modal links when preview is disabled", () => {
    const anchor = createLink("modal://promo");
    const openModal = vi.fn();
    const event = createClickEvent(anchor);

    const handled = captureRuntimeLinkClickFromEvent(event, {
      openModal,
      actions: undefined,
      resolveNodeById: undefined,
      previewEnabled: false,
    });

    expect(handled).toBe(false);
    expect(openModal).not.toHaveBeenCalled();
    anchor.remove();
  });

  it("ignores regular links", () => {
    const anchor = createLink("https://example.com");
    const openModal = vi.fn();
    const event = createClickEvent(anchor);

    const handled = captureRuntimeLinkClickFromEvent(event, {
      openModal,
      actions: undefined,
      resolveNodeById: undefined,
      previewEnabled: true,
    });

    expect(handled).toBe(false);
    expect(openModal).not.toHaveBeenCalled();
    anchor.remove();
  });

  it("ignores clicks that are not on links", () => {
    const button = document.createElement("button");

    document.body.appendChild(button);

    const openModal = vi.fn();
    const event = createClickEvent(button);

    const handled = captureRuntimeLinkClickFromEvent(event, {
      openModal,
      actions: undefined,
      resolveNodeById: undefined,
      previewEnabled: true,
    });

    expect(handled).toBe(false);
    expect(openModal).not.toHaveBeenCalled();
    button.remove();
  });

  it("runs action when clicking action link", () => {
    const anchor = createLink("action://openModal");
    const runAction = vi.fn();
    const event = createClickEvent(anchor);
    const alertMock = mockAlert();

    const handled = captureRuntimeLinkClickFromEvent(event, {
      openModal: undefined,
      actions: { openModal: runAction },
      resolveNodeById: undefined,
      previewEnabled: true,
    });

    expect(handled).toBe(true);
    expect(runAction).toHaveBeenCalledTimes(1);
    expect(alertMock).not.toHaveBeenCalled();
    anchor.remove();
  });

  it("passes action context with node id", () => {
    const { nodeWrapper, anchor } = createLinkInNode("action://addToCart", "hero-1");
    const runAction = vi.fn();
    const actionWithContext = (context: unknown) => runAction(context);
    const event = createClickEvent(anchor);
    const alertMock = mockAlert();

    const handled = captureRuntimeLinkClickFromEvent(event, {
      openModal: undefined,
      actions: { addToCart: actionWithContext },
      resolveNodeById: (nodeId) =>
        nodeId === "hero-1"
          ? { id: "hero-1", type: "hero", props: { title: "Hero title" }, layout: {} }
          : undefined,
      previewEnabled: true,
    });

    expect(handled).toBe(true);
    expect(runAction).toHaveBeenCalledWith(
      expect.objectContaining({
        actionName: "addToCart",
        href: "action://addToCart",
        nodeId: "hero-1",
        node: expect.objectContaining({ id: "hero-1", type: "hero" }),
        target: anchor,
        anchor,
      }),
    );
    expect(alertMock).not.toHaveBeenCalled();

    nodeWrapper.remove();
  });
});
