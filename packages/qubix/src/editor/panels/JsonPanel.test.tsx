import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it, vi } from "vitest";

import { defineBlock, defineCatalog } from "../../runtime/blockCatalog";
import { field } from "../../schema/editorFields";
import { createEditorFromCatalog } from "../createEditorFromCatalog";

const catalog = defineCatalog([
  defineBlock({
    type: "hero",
    name: "Hero",
    component: () => null,
    props: { title: field.text({ label: "Title", default: "Title" }) },
  }),
  defineBlock({ type: "box", name: "Box", component: () => null, props: {} }),
]);
const editor = createEditorFromCatalog({ catalog });
const hero = { type: "hero" as const, id: "hero", layout: {}, props: { title: "Hello" } };
const box = { type: "box" as const, id: "box", layout: {}, props: {}, children: [hero] };
const initial = {
  version: "1.0.0",
  blocks: [box],
  modals: { cart: { title: "Cart", blocks: [{ ...hero, id: "item" }] } },
};
const empty = { ...initial, blocks: [], modals: {} };

function Harness({ changed }: { changed: () => void }) {
  const validated = editor.validateConfig(initial);

  if (!validated.success) throw validated.error;

  const [page, setPage] = useState(validated.data);

  return (
    <editor.Provider
      config={page}
      onChange={(next) => {
        changed();
        setPage(next);
      }}
    >
      <editor.Controls defaultActive defaultTab="json" />
    </editor.Provider>
  );
}

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function input() {
  return screen.findByRole<HTMLTextAreaElement>("textbox", { name: "Page JSON" });
}

function edit(area: HTMLTextAreaElement, value: string) {
  fireEvent.change(area, { target: { value } });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

it("copies the entire page inside a modal and keeps native input shortcuts", async () => {
  const changed = vi.fn();
  const writeText = vi.fn().mockResolvedValue(undefined);
  const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");

  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });

  try {
    render(<Harness changed={changed} />);
    await input();
    click("Modals");
    fireEvent.click(await screen.findByText("Cart"));
    click("JSON");

    const area = await input();

    expect(JSON.parse(area.value)).toEqual(initial);
    click("Copy");
    await screen.findByText("Copied");
    expect(writeText).toHaveBeenCalledWith(area.value);
    expect(fireEvent.paste(area, { clipboardData: { getData: () => JSON.stringify(hero) } })).toBe(
      true,
    );
    expect(fireEvent.keyDown(area, { key: "z", ctrlKey: true })).toBe(true);
    edit(area, "{");
    edit(area, writeText.mock.calls[0][0]);
    expect(screen.getByText("Configuration is valid")).toBeTruthy();
    expect(changed).not.toHaveBeenCalled();
  } finally {
    if (original) Object.defineProperty(navigator, "clipboard", original);
    else Reflect.deleteProperty(navigator, "clipboard");
  }
});

it("distinguishes syntax errors and reports all catalog paths without committing", async () => {
  const changed = vi.fn();

  render(<Harness changed={changed} />);

  const area = await input();

  edit(area, "{");
  expect(screen.getByRole("alert")).toHaveTextContent("Invalid JSON");
  edit(
    area,
    JSON.stringify({
      blocks: [{ ...box, children: [{ ...hero, props: { title: 42 } }] }],
      modals: { cart: { blocks: [{ ...hero, type: "missing" }] } },
    }),
  );
  expect(screen.getByRole("alert")).toHaveTextContent("Errors found: 2");
  expect(screen.getByRole("button", { name: "Apply" })).toBeDisabled();
  expect(screen.getByText("blocks[0].children[0].props.title")).toBeTruthy();
  expect(screen.getByText("modals.cart.blocks[0].type")).toBeTruthy();
  expect(changed).not.toHaveBeenCalled();
  click("Reset");
  expect(JSON.parse(area.value)).toEqual(initial);
});

it("keeps a draft across tabs, commits once and confirms overwriting newer changes", async () => {
  const changed = vi.fn();

  render(<Harness changed={changed} />);
  edit(await input(), JSON.stringify(empty));
  click("Layers");
  click("JSON");

  const area = await input();

  expect(JSON.parse(area.value)).toEqual(empty);
  expect(changed).not.toHaveBeenCalled();
  click("Apply");
  expect(changed).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByTitle(/^Undo/));
  expect(JSON.parse(area.value)).toEqual(initial);
  fireEvent.click(screen.getByTitle(/^Redo/));
  expect(JSON.parse(area.value)).toEqual(empty);
  edit(area, JSON.stringify({ ...empty, version: "2.0.0" }));
  fireEvent.click(screen.getByTitle(/^Undo/));

  const confirm = vi.fn(() => false);

  vi.stubGlobal("confirm", confirm);
  click("Apply");
  expect(confirm).toHaveBeenCalledOnce();
  expect(changed).toHaveBeenCalledTimes(4);
  click("Reset");
  expect(JSON.parse(area.value)).toEqual(initial);
});

it("leaves the modal canvas when the applied document removes that modal", async () => {
  render(<Harness changed={vi.fn()} />);
  await input();
  click("Modals");
  fireEvent.click(await screen.findByText("Cart"));
  click("JSON");

  const area = await input();

  expect(screen.getByTitle("Modal settings")).toBeTruthy();
  edit(area, JSON.stringify(empty));
  click("Apply");
  expect(screen.queryByTitle("Modal settings")).toBeNull();
  fireEvent.click(screen.getByTitle(/^Undo/));
  expect(JSON.parse(area.value)).toEqual(initial);
  expect(screen.queryByTitle("Modal settings")).toBeNull();
});

it("shows multiple syntax errors live, including after reopening the tab", async () => {
  render(<Harness changed={vi.fn()} />);

  const area = await input();

  expect(screen.queryByRole("button", { name: "Validate" })).toBeNull();
  expect(screen.getByText("Configuration is valid")).toBeTruthy();
  edit(area, '{\n"blocks": ,\n"modals": \n}');
  expect(screen.getByText("Line 2, column 11")).toBeTruthy();
  expect(screen.getByText("Line 4, column 1")).toBeTruthy();
  click("Layers");
  click("JSON");

  const reopened = await input();

  expect(screen.getByRole("alert")).toHaveTextContent("Errors found: 2");
  edit(reopened, JSON.stringify(empty));
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByText("Configuration is valid")).toBeTruthy();
});
