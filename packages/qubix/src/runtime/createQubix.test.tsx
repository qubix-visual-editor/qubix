import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, it, expect, vi } from "vitest";

import { RenderBlockChildren } from "../integration/RenderBlockChildren";

import { defineQubixNodes } from "./blockCatalog";
import { createQubix } from "./createQubix";

import type { QubixNode } from "../validation";

function Tabs() {
  const [tab, setTab] = useState(1);

  return (
    <>
      <button onClick={() => setTab(2)}>Tab {tab}</button>
      <input aria-label="Local" />
    </>
  );
}
const catalog = defineQubixNodes({
  box: {
    name: "Box",
    component: ({ children }: Record<string, unknown>) => (
      <RenderBlockChildren>{children as QubixNode[]}</RenderBlockChildren>
    ),
    props: {},
  },
  tabs: { name: "Tabs", component: Tabs, props: {} },
});
const launcher = () => screen.getByRole("button", { name: "Open editor" });
const close = () => screen.findByRole("button", { name: /^close$/i }, { timeout: 4000 });

describe("Qubix Page", () => {
  it("loads only on demand and preserves nested components while toggling", async () => {
    const loadEditorOptions = vi.fn(async () => ({}));
    const q = createQubix({ catalog, loadEditorOptions });
    const config = {
      version: "1.0.0",
      blocks: [q.createBlock("box", {}, {}, [q.createBlock("tabs")])],
      modals: {},
    };
    const view = render(
      <q.Page config={config}>
        <q.Editor defaultActive />
      </q.Page>,
    );

    expect(screen.queryByText("Open editor")).toBeNull();
    view.rerender(
      <q.Page config={config} onChange={vi.fn()}>
        <q.Editor />
      </q.Page>,
    );
    const input = screen.getByLabelText("Local");
    const child = input.closest("[data-qubix-node-id]")!;
    const root = child.parentElement!;

    expect(root.getAttribute("data-qubix-node-id")).toBe(config.blocks[0].id);
    expect(child.getAttribute("data-qubix-node-id")).toBe(config.blocks[0].children![0].id);
    expect(root.style.display).toBe("contents");
    expect(
      view.container.querySelector("[data-qubix-node-scope], [data-qubix-drop-cell]"),
    ).toBeNull();
    fireEvent.change(input, { target: { value: "local state" } });
    fireEvent.click(screen.getByText("Tab 1"));
    expect(loadEditorOptions).not.toHaveBeenCalled();
    fireEvent.click(launcher());
    const button = await close();

    expect(screen.getByLabelText("Local")).toBe(input);
    expect(root.hasAttribute("data-qubix-drop-cell")).toBe(true);
    const scope = root.getAttribute("data-qubix-node-scope");

    expect(scope).toBeTruthy();
    expect(child.getAttribute("data-qubix-node-scope")).toBe(scope);
    fireEvent.click(button);
    expect(input.closest("[data-qubix-node-id]")).toBe(child);
    expect(
      view.container.querySelector("[data-qubix-node-scope], [data-qubix-drop-cell]"),
    ).toBeNull();
    expect(screen.getByLabelText("Local")).toBe(input);
    expect(screen.getByDisplayValue("local state")).toBe(input);
    expect(screen.getByText("Tab 2")).toBeTruthy();
    expect(loadEditorOptions).toHaveBeenCalledTimes(1);
  });
  it("keeps the page mounted on failed lazy imports and allows retry", async () => {
    const load = vi.fn(async () => ({})).mockRejectedValueOnce(Error("offline"));
    const q = createQubix({ catalog, loadEditorOptions: load });
    const config = { version: "1.0.0", blocks: [q.createBlock("tabs")], modals: {} };
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    try {
      render(
        <q.Page config={config} onChange={vi.fn()}>
          <q.Editor />
        </q.Page>,
      );
      const field = screen.getByLabelText("Local");

      fireEvent.click(launcher());
      fireEvent.click(await screen.findByText("Retry loading editor"));
      await close();
      expect(screen.getByLabelText("Local")).toBe(field);
      expect(load).toHaveBeenCalledTimes(2);
    } finally {
      log.mockRestore();
    }
  });
  it("isolates matching IDs across catalogs and restores history on reopen", async () => {
    function make(label: string) {
      const q = createQubix({
        catalog: defineQubixNodes({
          item: { name: label, props: {}, component: () => <p>{label}</p> },
        }),
      });

      return function Widget() {
        const [config, update] = useState(() => ({
          version: "1.0.0",
          blocks: [{ ...q.createBlock("item"), id: "same" }],
          modals: {},
        }));

        return (
          <q.Page config={config} onChange={update}>
            <q.Editor defaultActive />
          </q.Page>
        );
      };
    }
    const Left = make("First page"),
      Right = make("Second page");

    render(
      <>
        <Left />
        <Right />
      </>,
    );
    const buttons = () => screen.getAllByRole("button", { name: /^close$/i });

    await waitFor(() => expect(buttons()).toHaveLength(2));
    fireEvent.click(screen.getByText("Second page", { selector: "p" }));
    fireEvent.keyDown(document, { key: "d", ctrlKey: true });
    await waitFor(() =>
      expect(screen.getAllByText("Second page", { selector: "p" })).toHaveLength(2),
    );
    expect(screen.getAllByText("First page", { selector: "p" })).toHaveLength(1);
    fireEvent.click(buttons()[1]);
    fireEvent.click(launcher());
    await waitFor(() => expect(buttons()).toHaveLength(2));
    fireEvent.click(screen.getAllByText("Second page", { selector: "p" })[0]);
    fireEvent.keyDown(document, { key: "z", ctrlKey: true });
    await waitFor(() =>
      expect(screen.getAllByText("Second page", { selector: "p" })).toHaveLength(1),
    );
  });
});
