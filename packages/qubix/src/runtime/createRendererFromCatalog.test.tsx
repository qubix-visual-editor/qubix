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
