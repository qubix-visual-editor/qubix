import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";

import { defineBlock, defineCatalog } from "../../runtime/blockCatalog";
import { createEditorFromCatalog } from "../createEditorFromCatalog";
import { useEditor } from "../useEditor";

const { Provider, validateConfig } = createEditorFromCatalog({
  catalog: defineCatalog([
    defineBlock({ type: "box", name: "Box", component: () => null, props: {} }),
  ]),
});

function Controls() {
  const { editor } = useEditor({
    defaultActive: true,
    collaboration: () => <input data-testid="session" />,
  });
  return editor;
}

async function setup(phone: boolean, ids: string[] = [], onChange = vi.fn()) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: phone && query.includes("pointer: coarse"),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  const config = validateConfig({
    version: "test",
    blocks: ids.map((id) => ({ id, layerTitle: id, type: "box" as const, layout: {}, props: {} })),
  });
  if (!config.success) throw config.error;
  render(
    <Provider config={config.data} onChange={onChange}>
      <Controls />
    </Provider>,
  );
  return within(await screen.findByRole("navigation"));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

it("returns from a nested phone tab and keeps collaboration mounted while collapsed", async () => {
  const dock = await setup(true);
  const session = screen.getByTestId("session");
  const more = dock.getByRole("button", { name: "More" });
  fireEvent.click(more);
  fireEvent.click(screen.getByRole("button", { name: "Modals" }));
  fireEvent.click(screen.getByRole("button", { name: "Back" }));
  expect(screen.getByRole("button", { name: "Modals" })).toBeTruthy();
  fireEvent.click(more);
  expect(more.hasAttribute("aria-current")).toBe(false);
  expect(screen.getByTestId("session")).toBe(session);
});

it("keeps desktop tabs available in mobile preview", async () => {
  const tabs = await setup(false);
  fireEvent.click(screen.getByTitle("Mobile"));
  const json = tabs.getByRole("button", { name: "JSON" });
  fireEvent.click(json);
  expect(json.getAttribute("aria-current")).toBe("true");
  expect(tabs.queryByRole("button", { name: "More" })).toBeNull();
});

it("tracks the phone keyboard before the first panel interaction", async () => {
  const viewport = Object.assign(new EventTarget(), { height: 700, offsetTop: 0 });

  vi.stubGlobal("visualViewport", viewport);
  await setup(true);

  const panel = screen.getByRole("complementary");

  viewport.height = 420;
  viewport.dispatchEvent(new Event("resize"));

  expect(panel.style.getPropertyValue("--available")).toBe("420px");
  expect(panel.style.bottom).toBe(`${Math.max(0, innerHeight - 420)}px`);
});

it("ignores small visualViewport scrolls while the keyboard is closed", async () => {
  const viewport = Object.assign(new EventTarget(), { height: innerHeight, offsetTop: 0 });

  vi.stubGlobal("visualViewport", viewport);
  await setup(true);

  const panel = screen.getByRole("complementary");

  expect(panel.style.bottom).toBe("0px");

  viewport.offsetTop = 24;
  viewport.height = innerHeight - 24;
  viewport.dispatchEvent(new Event("scroll"));

  expect(panel.style.bottom).toBe("0px");
});

it("moves selected phone layers together and excludes them from destinations", async () => {
  const change = vi.fn();
  const dock = await setup(true, ["First", "Second", "Third"], change);
  fireEvent.click(dock.getByRole("button", { name: "Layers" }));
  fireEvent.click(await screen.findByRole("button", { name: "Select" }));
  fireEvent.click(screen.getByTitle("First"));
  fireEvent.click(screen.getByTitle("Second"));
  fireEvent.click(screen.getByRole("button", { name: "Move to" }));
  const user = userEvent.setup();
  act(() => screen.getByRole("button", { name: /Destination/ }).focus());
  await user.keyboard("{Enter}");
  const destinations = await screen.findByRole("listbox");
  expect(destinations.textContent).not.toMatch(/First|Second/);
  expect(destinations.textContent).toContain("Third");
  await user.keyboard("{Escape}");
  fireEvent.click(screen.getByRole("button", { name: "Move to" }));
  expect(change.mock.lastCall?.[0].blocks.map(({ id }: { id: string }) => id)).toEqual([
    "Third",
    "First",
    "Second",
  ]);
});
