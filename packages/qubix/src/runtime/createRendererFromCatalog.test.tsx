import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";

import { field } from "../schema/editorFields";

import { defineQubixNodes } from "./blockCatalog";
import { createRendererFromCatalog } from "./createRendererFromCatalog";

const catalog = defineQubixNodes({
  hero: {
    name: "Hero",
    component: ((props: { title: string }) => <div>{props.title}</div>) as (
      props: Record<string, unknown>,
    ) => React.ReactNode,
    props: {
      title: field.text({ label: "Title", default: "Default title" }),
    },
  },
  cta: {
    name: "CTA",
    component: ((props: { href: string; label: string }) => (
      <a href={props.href}>{props.label}</a>
    )) as (props: Record<string, unknown>) => React.ReactNode,
    props: {
      href: field.text({ label: "Href", default: "https://example.com" }),
      label: field.text({ label: "Label", default: "Open" }),
    },
  },
});

describe("createRendererFromCatalog", () => {
  it("renders page blocks through runtime registry", () => {
    const runtime = createRendererFromCatalog({ catalog });
    const page = runtime.renderPage({
      version: "1.0.0",
      blocks: [{ id: "hero-1", type: "hero", props: { title: "Runtime title" }, layout: {} }],
      modals: {},
    });

    render(page);
    expect(screen.getByText("Runtime title")).toBeTruthy();
    expect(document.querySelector('[data-qubix-node-id="hero-1"]')).toBeTruthy();
  });

  it("adds node-id wrappers for modal blocks rendered by modal host content", () => {
    const runtime = createRendererFromCatalog({
      catalog,
      renderModal: ({ isOpen, content }) =>
        isOpen ? <div data-testid="modal-host">{content}</div> : null,
    });
    const page = runtime.renderPage({
      version: "1.0.0",
      blocks: [
        {
          id: "cta-1",
          type: "cta",
          props: { href: "modal://promo", label: "Open modal" },
          layout: {},
        },
      ],
      modals: {
        promo: {
          title: "Promo",
          blocks: [{ id: "hero-2", type: "hero", props: { title: "Inside modal" }, layout: {} }],
        },
      },
    });

    render(page);
    fireEvent.click(screen.getByText("Open modal"));

    expect(screen.getByTestId("modal-host")).toBeTruthy();
    expect(document.querySelector('[data-qubix-node-id="hero-2"]')).toBeTruthy();
  });

  it("keeps an open modal mounted while enabling and disabling drop targets", () => {
    const runtime = createRendererFromCatalog({ catalog, renderModal: ({ content }) => content });
    const page = (nodeScope?: string) =>
      runtime.renderPage(
        {
          version: "1.0.0",
          blocks: [],
          modals: {
            promo: {
              blocks: [
                {
                  id: "inside",
                  type: "hero",
                  layout: { maxWidth: [1000], alignment: ["center"] },
                  props: { title: "Promo" },
                },
              ],
            },
          },
        },
        { openedModalId: "promo", openModal: vi.fn(), closeModal: vi.fn(), nodeScope },
      );
    const view = render(page());
    const content = screen.getByText("Promo");
    const wrapper = content.parentElement!;

    expect(wrapper.style.display).toBe("contents");
    expect(wrapper.getAttribute("data-qubix-node-id")).toBe("inside");
    expect(view.container.querySelector("[data-qubix-drop-parent]")).toBeNull();
    view.rerender(page("local"));
    expect(screen.getByText("Promo")).toBe(content);
    expect(wrapper.matches("[data-qubix-drop-cell][data-qubix-node-scope=local]")).toBe(true);
    expect(wrapper.dataset.overlayMaxWidth).toBe("1000");
    expect(wrapper.dataset.overlayAlignment).toBe("center");
    view.rerender(page());
    expect(wrapper.dataset.overlayMaxWidth).toBeUndefined();
    expect(screen.getByText("Promo")).toBe(content);
    expect(
      view.container.querySelector("[data-qubix-drop-cell], [data-qubix-node-scope]"),
    ).toBeNull();
  });

  it("renders a controlled open modal without a link click", () => {
    const runtime = createRendererFromCatalog({
      catalog,
      renderModal: ({ isOpen, content }) =>
        isOpen ? <div data-testid="modal-host">{content}</div> : null,
    });

    render(
      runtime.renderPage(
        {
          version: "1.0.0",
          blocks: [
            {
              id: "cta-1",
              type: "cta",
              props: { href: "modal://promo", label: "Open modal" },
              layout: {},
            },
          ],
          modals: {
            promo: {
              title: "Promo",
              blocks: [
                { id: "hero-2", type: "hero", props: { title: "Inside modal" }, layout: {} },
              ],
            },
          },
        },
        { openedModalId: "promo", openModal: vi.fn(), closeModal: vi.fn() },
      ),
    );

    expect(screen.getByTestId("modal-host")).toBeTruthy();
    expect(screen.getByText("Inside modal")).toBeTruthy();
  });

  it("passes the published modal contract to renderModal", () => {
    const renderModal = vi.fn(({ isOpen, content }) =>
      isOpen ? <div data-testid="modal-host">{content}</div> : null,
    );
    const runtime = createRendererFromCatalog({ catalog, renderModal });

    render(
      runtime.renderPage({
        version: "1.0.0",
        blocks: [
          {
            id: "cta-1",
            type: "cta",
            props: { href: "modal://promo", label: "Open modal" },
            layout: {},
          },
        ],
        modals: {
          promo: {
            title: "Promo",
            blocks: [{ id: "hero-2", type: "hero", props: { title: "Inside modal" }, layout: {} }],
          },
        },
      }),
    );
    fireEvent.click(screen.getByText("Open modal"));

    expect(renderModal).toHaveBeenCalledWith(
      expect.objectContaining({
        isOpen: true,
        modalId: "promo",
        mode: "desktop",
        blocks: [expect.objectContaining({ id: "hero-2", type: "hero" })],
        modals: expect.objectContaining({
          promo: expect.objectContaining({ title: "Promo" }),
        }),
      }),
    );
    expect(renderModal.mock.calls.at(-1)?.[0]).toEqual(
      expect.objectContaining({
        onClose: expect.any(Function),
        content: expect.anything(),
      }),
    );
    expect(renderModal.mock.calls.at(-1)?.[0]).not.toHaveProperty("width");
  });

  it("resolves clicked node and passes it to runtime action context", () => {
    const runtime = createRendererFromCatalog({ catalog });
    const actionContextSpy = vi.fn();
    const page = runtime.renderPage(
      {
        version: "1.0.0",
        blocks: [
          {
            id: "cta-1",
            type: "cta",
            props: { href: "action://addToCart", label: "Add to cart" },
            layout: {},
          },
        ],
        modals: {},
      },
      {
        actions: {
          addToCart: (context: unknown) => actionContextSpy(context),
        },
      },
    );

    render(page);
    fireEvent.click(screen.getByText("Add to cart"));

    expect(actionContextSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        actionName: "addToCart",
        nodeId: "cta-1",
        node: expect.objectContaining({ id: "cta-1", type: "cta" }),
      }),
    );
  });
});

it("marks separate empty page and modal roots in editor mode", () => {
  const runtime = createRendererFromCatalog({
    catalog,
    renderModal: ({ content }) => <aside>{content}</aside>,
  });
  const { container } = render(
    runtime.renderPage(
      { version: "1.0.0", blocks: [], modals: { promo: { title: "Promo", blocks: [] } } },
      { nodeScope: "local", openedModalId: "promo", openModal: vi.fn(), closeModal: vi.fn() },
    ),
  );
  const roots = container.querySelectorAll(
    '[data-qubix-drop-parent][data-qubix-drop-root="local"]',
  );

  expect(roots).toHaveLength(2);
  expect(roots[0]).not.toHaveAttribute("data-qubix-drop-modal");
  expect(roots[1]).toHaveAttribute("data-qubix-drop-modal", "promo");
});
