import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";

import { defineBlock, defineCatalog } from "../../runtime/blockCatalog";
import { editorCommit, editorVersion } from "../buildInfo";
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

  return within(await screen.findByRole("navigation", undefined, { timeout: 4000 }));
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
  fireEvent.click(screen.getByRole("button", { name: "More" }));
  expect(screen.getByRole("button", { name: "More" }).hasAttribute("aria-current")).toBe(false);
  expect(screen.getByTestId("session")).toBe(session);
});

it("keeps an unfinished JSON draft when the phone sheet unmounts its content", async () => {
  const dock = await setup(true);
  const more = dock.getByRole("button", { name: "More" });

  function openJson() {
    fireEvent.click(more);
    fireEvent.click(screen.getByRole("button", { name: "Page JSON" }));

    return screen.findByRole("textbox", { name: "Page JSON" });
  }

  const draft = '{"blocks": [';

  fireEvent.change(await openJson(), { target: { value: draft } });
  fireEvent.click(screen.getByRole("button", { name: "Back" }));
  fireEvent.click(more);
  expect(document.querySelector("[data-phone-sheet]")).toBeNull();
  expect(await openJson()).toHaveValue(draft);
});

it("keeps the Styles tab when reopening the phone sheet", async () => {
  const dock = await setup(true, ["First"]);

  fireEvent.click(dock.getByRole("button", { name: "Layers" }));
  fireEvent.click(await screen.findByTitle("First", undefined, { timeout: 4000 }));

  const properties = dock.getByRole("button", { name: "Properties" });

  fireEvent.click(properties);
  fireEvent.click(await screen.findByRole("button", { name: "Styles" }, { timeout: 4000 }));
  fireEvent.click(properties);
  expect(document.querySelector("[data-phone-sheet]")).toBeNull();
  fireEvent.click(properties);
  expect(await screen.findByRole("button", { name: "Styles" }, { timeout: 4000 })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

it("keeps desktop tabs available in mobile preview", async () => {
  const tabs = await setup(false);

  fireEvent.click(screen.getByTitle("Mobile"));

  const json = tabs.getByRole("button", { name: "JSON" });

  fireEvent.click(json);
  expect(json.getAttribute("aria-current")).toBe("true");
  expect(tabs.queryByRole("button", { name: "More" })).toBeNull();
});

async function setupViewport() {
  const viewport = Object.assign(new EventTarget(), { height: innerHeight, offsetTop: 0 });

  vi.stubGlobal("visualViewport", viewport);
  await setup(true);

  const panel = screen.getByRole("complementary");

  function resize(height: number, offsetTop = 0) {
    viewport.height = height;
    viewport.offsetTop = offsetTop;
    viewport.dispatchEvent(new Event(offsetTop ? "scroll" : "resize"));
  }

  return { panel, resize };
}

it("tracks the keyboard before the first panel interaction and as the viewport shifts", async () => {
  const { panel, resize } = await setupViewport();

  resize(420);
  expect(panel.hasAttribute("data-keyboard")).toBe(true);
  expect(panel.style.getPropertyValue("--available")).toBe("420px");
  expect(panel.style.bottom).toBe(`${innerHeight - 420}px`);

  resize(420, 36);
  expect(panel.hasAttribute("data-keyboard")).toBe(true);
  expect(panel.style.bottom).toBe(`${innerHeight - 420 - 36}px`);
});

it.each([
  [24, 24],
  [48, 0],
])("ignores a %ipx viewport change from browser controls", async (delta, offset) => {
  const { panel, resize } = await setupViewport();

  resize(innerHeight - delta, offset);
  expect(panel.hasAttribute("data-keyboard")).toBe(false);
  expect(panel.style.bottom).toBe("");
  expect(panel.style.getPropertyValue("--available")).toBe("");
});

it("reserves only the dock height while Safari moves its bottom controls", async () => {
  const { panel, resize } = await setupViewport();
  const spacer = document.querySelector<HTMLElement>("[data-phone-spacer]")!;
  const measure = vi
    .spyOn(panel, "getBoundingClientRect")
    .mockReturnValue(new DOMRect(0, innerHeight - 110, 390, 62));
  const layers = screen.getByRole("button", { name: "Layers" });

  fireEvent.click(layers);
  fireEvent.click(layers);
  expect(spacer.style.height).toBe("62px");

  measure.mockClear();
  resize(innerHeight - 48);
  resize(innerHeight - 24, 24);
  resize(innerHeight);
  expect(measure).not.toHaveBeenCalled();
  expect(spacer.style.height).toBe("62px");
  expect(panel.style.bottom).toBe("");
});

it("restores the dock when the keyboard closes even if search keeps focus", async () => {
  const { panel, resize } = await setupViewport();

  fireEvent.click(screen.getByRole("button", { name: "Add" }));
  fireEvent.click(await screen.findByRole("button", { name: "Search components" }));

  const search = screen.getByRole("searchbox");

  search.focus();
  resize(420);
  expect(panel.hasAttribute("data-keyboard")).toBe(true);
  resize(innerHeight);
  expect(document.activeElement).toBe(search);
  expect(panel.hasAttribute("data-keyboard")).toBe(false);
  expect(panel.style.bottom).toBe("");
  expect(panel.style.getPropertyValue("--available")).toBe("");
});

it("opens the phone sheet from the dock and keeps the dock clickable", async () => {
  const dock = await setup(true);

  fireEvent.click(dock.getByRole("button", { name: "Properties" }));

  expect(document.querySelector("[data-phone-sheet]")).toBeTruthy();
  expect(screen.queryByRole("dialog")).toBeNull();

  fireEvent.click(dock.getByRole("button", { name: "Layers" }));
  expect(dock.getByRole("button", { name: "Layers" }).getAttribute("aria-current")).toBe("true");
  expect(document.querySelector("[data-phone-sheet]")).toBeTruthy();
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

  expect(destinations.closest("[data-qubix-portals]")).not.toBeNull();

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

it("moves only the sheet surface once per frame and cancels a pending drag", async () => {
  const dock = await setup(true);

  fireEvent.click(dock.getByRole("button", { name: "Properties" }));

  const sheet = document.querySelector<HTMLElement>("[data-phone-sheet]")!;
  const surface = sheet.firstElementChild as HTMLElement;
  const grip = sheet.querySelector("button")!;

  grip.setPointerCapture = vi.fn();

  const spacer = document.querySelector<HTMLElement>("[data-phone-spacer]")!;
  const height = spacer.style.height;
  const measure = vi
    .spyOn(sheet, "getBoundingClientRect")
    .mockReturnValue(new DOMRect(0, 300, 390, 450));
  const request = vi.fn<(callback: FrameRequestCallback) => number>().mockReturnValue(42);
  const cancel = vi.fn();

  vi.stubGlobal("requestAnimationFrame", request);
  vi.stubGlobal("cancelAnimationFrame", cancel);

  fireEvent.pointerDown(grip, { pointerId: 1, clientY: 310, button: 0 });
  measure.mockClear();
  fireEvent.pointerMove(grip, { pointerId: 1, clientY: 340 });
  fireEvent.pointerMove(grip, { pointerId: 1, clientY: 380 });
  expect(request).toHaveBeenCalledTimes(1);
  request.mock.calls[0][0](16);
  expect(surface.style.transform).toContain("70px");
  expect(measure).not.toHaveBeenCalled();
  expect(spacer.style.height).toBe(height);
  fireEvent.pointerMove(grip, { pointerId: 1, clientY: 390 });
  fireEvent.pointerCancel(grip, { pointerId: 1 });
  expect(cancel).toHaveBeenCalledWith(42);
  expect(sheet.hasAttribute("data-moving")).toBe(false);
  expect(surface.style.transform).toBe("");
});

it("keeps the sheet offscreen when the close animation finishes and resets on reopen", async () => {
  const dock = await setup(true);
  const properties = dock.getByRole("button", { name: "Properties" });

  fireEvent.click(properties);

  const sheet = document.querySelector<HTMLElement>("[data-phone-sheet]")!;
  const surface = sheet.firstElementChild as HTMLElement;
  const grip = sheet.querySelector("button")!;

  grip.setPointerCapture = vi.fn();
  vi.spyOn(sheet, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 300, 390, 450));

  const animation = { onfinish: vi.fn(), cancel: vi.fn() };

  surface.animate = vi.fn().mockReturnValue(animation);

  fireEvent.pointerDown(grip, { pointerId: 1, clientY: 310, button: 0 });
  fireEvent.pointerMove(grip, { pointerId: 1, clientY: 620 });
  fireEvent.pointerUp(grip, { pointerId: 1, clientY: 620 });

  expect(surface.style.transform).toBe("translate3d(0, 450px, 0)");
  act(() => {
    animation.onfinish();
  });
  expect(sheet.hidden).toBe(true);
  fireEvent.click(properties);
  expect(sheet.hidden).toBe(false);
  expect(surface.style.transform).toBe("");
});

it("shows editor version and commit on the properties tab", async () => {
  const stamp = `${editorVersion} · ${editorCommit}`;
  const tabs = await setup(false);

  expect(screen.queryByText(stamp)).toBeNull();
  fireEvent.click(tabs.getByRole("button", { name: "Properties" }));
  expect(await screen.findByText(stamp)).toBeTruthy();
  fireEvent.click(tabs.getByRole("button", { name: "Layers" }));
  expect(screen.queryByText(stamp)).toBeNull();
});

it("keeps More in the same expanded phone sheet as Properties", async () => {
  const dock = await setup(true);

  fireEvent.click(dock.getByRole("button", { name: "Properties" }));

  const sheet = document.querySelector<HTMLElement>("[data-phone-sheet]")!;

  fireEvent.click(sheet.querySelector("button")!, { detail: 0 });
  expect(sheet.hasAttribute("data-expanded")).toBe(true);
  fireEvent.click(dock.getByRole("button", { name: "More" }));
  expect(within(sheet).getByRole("button", { name: "Modals" })).toBeTruthy();
  expect(sheet.hasAttribute("data-expanded")).toBe(true);
});
