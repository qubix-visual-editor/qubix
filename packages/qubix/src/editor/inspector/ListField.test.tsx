import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";

import { ListField } from "./ListField";

import type { EmbeddedEnvironment } from "../provider/context";

const environment = { scope: "test" } as EmbeddedEnvironment;
const field = { type: "list" as const, label: "Stack", getOptionLabel: String };

function Stack({ change }: { change: (items: unknown[]) => void }) {
  const [items, setItems] = useState<unknown[]>(["React", "TypeScript", "JSON"]);

  return (
    <ListField
      environment={environment}
      value={items}
      field={field}
      onChange={(next) => {
        setItems(next);
        change(next);
      }}
      render={(item) => <input readOnly value={String(item)} />}
    />
  );
}

it("toggles one editor at a time without replacing the focused row", async () => {
  const user = userEvent.setup();

  render(<Stack change={vi.fn()} />);

  const first = screen.getByRole("button", { name: "Open React" });

  first.focus();
  await user.keyboard("{Enter}");
  expect(first).toHaveFocus();
  expect(first).toHaveAttribute("aria-expanded", "true");
  await user.click(screen.getByText("TypeScript"));
  expect(screen.queryByDisplayValue("React")).toBeNull();
  expect(screen.getByDisplayValue("TypeScript")).toBeTruthy();
  await user.keyboard(" ");
  expect(screen.queryByRole("textbox")).toBeNull();
});

it("inserts on drop, keeps the expanded row and ignores cancelled drags", () => {
  const change = vi.fn();
  const { container } = render(<Stack change={change} />);

  fireEvent.click(screen.getByText("TypeScript"));

  const input = screen.getByDisplayValue("TypeScript");
  const list = container.querySelector<HTMLElement>("[data-reorder-list]")!;
  const grip = list.querySelector<HTMLElement>("[data-list-grip]")!;

  grip.setPointerCapture = vi.fn();
  grip.hasPointerCapture = () => false;
  vi.spyOn(list, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 180, 120));
  Array.from(list.children).forEach((row, i) =>
    vi.spyOn(row, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 40 * i, 180, 40)),
  );

  const hit = vi.spyOn(document, "elementFromPoint").mockReturnValue(list);
  const pointer = { pointerId: 1, isPrimary: true, button: 0, clientX: 10, clientY: 110 };

  function start() {
    fireEvent.pointerDown(grip, { ...pointer, clientY: 10 });
    fireEvent.pointerMove(window, pointer);
  }

  try {
    start();
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.pointerUp(window, pointer);
    start();
    fireEvent.pointerCancel(window, pointer);
    start();
    fireEvent.pointerUp(window, { ...pointer, clientX: 200 });
    start();
    fireEvent.pointerUp(window, { ...pointer, clientY: 15 });
    expect(change).not.toHaveBeenCalled();
    start();
    expect(list.querySelector('[data-insert="after"]')).toBeTruthy();
    fireEvent.pointerUp(window, pointer);
    expect(change).toHaveBeenCalledTimes(1);
    expect(change).toHaveBeenCalledWith(["TypeScript", "JSON", "React"]);
    expect(list.firstElementChild).toContainElement(input);
  } finally {
    hit.mockRestore();
  }
});

it("ranks title matches, marks existing results and keeps the picker open on add", async () => {
  const change = vi.fn();
  const adapter = {
    key: "packages",
    search: async () => ["other", "preact", "react-dom", "react"],
    getResultTitle: String,
    getResultSubtitle: () => "1.2.3",
    getListItemId: String,
    mapResultToListItem: String,
  };

  render(
    <ListField
      environment={{ ...environment, listSearchAdapters: [adapter] }}
      field={{ ...field, searchPicker: { adapterKey: adapter.key, keepOpenOnAdd: true } }}
      value={["react"]}
      onChange={change}
    />,
  );

  const input = screen.getByRole("searchbox");

  fireEvent.change(input, { target: { value: "React" } });

  const exact = await screen.findByTitle("react");

  expect(exact).toBeDisabled();
  expect(Array.from(exact.parentElement!.children, (el) => el.getAttribute("title"))).toEqual([
    "react",
    "react-dom",
    "preact",
    "other",
  ]);

  const result = screen.getByTitle("react-dom");

  expect(result).toHaveTextContent("1.2.3");
  expect(result.querySelector("mark")).toHaveTextContent("react");
  fireEvent.click(result);
  expect(change).toHaveBeenCalledWith(["react", "react-dom"]);
  expect(input).toHaveValue("React");
  fireEvent.change(input, { target: { value: "" } });
  expect(screen.queryByTitle("react-dom")).toBeNull();
});
