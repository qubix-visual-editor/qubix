import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Box, defaultBoxProps, type SlotBlockProps } from "../../integration";
import { defineBlock, defineCatalog } from "../../runtime/blockCatalog";
import { field } from "../../schema/editorFields";
import { createEditorFromCatalog } from "../createEditorFromCatalog";

const catalog = defineCatalog([
  defineBlock({
    type: "text",
    name: "Text",
    component: (props) => <p>{props.text}</p>,
    props: {
      text: field.text({ label: "Text", default: "Hello" }),
    },
  }),
  defineBlock({
    type: "box",
    name: "Box",
    component: ({ children }: SlotBlockProps) => (
      <Box {...defaultBoxProps} children={Array.isArray(children) ? children : [children]} />
    ),
    props: {},
  }),
]);
const editor = createEditorFromCatalog({ catalog });

function pageOf(blocks: NonNullable<Parameters<typeof editor.validateConfig>[0]["blocks"]>) {
  const result = editor.validateConfig({ version: "1.0.0", blocks, modals: {} });

  if (!result.success) {
    throw new Error("invalid fixture");
  }

  return result.data;
}

function Harness({ initial }: { initial: ReturnType<typeof pageOf> }) {
  const [page, setPage] = useState(initial);

  return (
    <editor.Provider config={page} onChange={setPage}>
      <editor.Controls defaultActive />
      <output data-testid="page">{JSON.stringify(page)}</output>
    </editor.Provider>
  );
}

function currentPage() {
  return JSON.parse(screen.getByTestId("page").textContent ?? "{}") as ReturnType<typeof pageOf>;
}

function press(key: string, extras: KeyboardEventInit = {}) {
  act(() => {
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...extras }),
    );
  });
}

async function openEditor(initial: ReturnType<typeof pageOf>) {
  render(<Harness initial={initial} />);
  await screen.findByRole("button", { name: /keyboard shortcuts/i }, { timeout: 4000 });
}

async function selectText(text: string) {
  act(() => {
    screen.getByText(text).click();
  });
  await waitFor(() => expect(document.querySelector("[data-selected-frame]")).toBeTruthy());
}

describe("embedded editor hotkeys", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "confirm",
      vi.fn(() => true),
    );
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  it("only handles shortcuts for the active instance and releases them on close", async () => {
    const page = (text: string) =>
      pageOf([{ id: "same", type: "text", props: { text }, layout: {} }]);

    render(
      <>
        <button type="button">Host</button>
        <Harness initial={page("Left")} />
        <Harness initial={page("Right")} />
      </>,
    );
    await waitFor(
      () => expect(screen.getAllByRole("button", { name: /keyboard shortcuts/i })).toHaveLength(2),
      { timeout: 4000 },
    );
    await selectText("Left");
    await selectText("Right");
    expect(document.querySelectorAll("[data-selected-frame]")).toHaveLength(2);
    press("d", { ctrlKey: true });

    const sizes = () =>
      screen
        .getAllByTestId("page")
        .map((output) => JSON.parse(output.textContent ?? "{}").blocks.length);

    await waitFor(() => expect(sizes()).toEqual([1, 2]));
    act(() => screen.getByText("Host").click());
    expect(document.querySelectorAll("[data-selected-frame]")).toHaveLength(2);
    press("?");
    expect(screen.queryByRole("heading", { name: /keyboard shortcuts/i })).toBeNull();
    press("Delete");
    expect(sizes()).toEqual([1, 2]);
    fireEvent.click(document.body);
    press("Escape");
    expect(document.querySelectorAll("[data-selected-frame]")).toHaveLength(1);

    for (const close of screen.getAllByRole("button", { name: /^close$/i }))
      act(() => close.click());
    expect(document.querySelector("[data-editor-editing]")).toBeNull();
    expect(document.querySelector("[data-qubix-embedded-ui]")).toBeNull();

    const event = new KeyboardEvent("keydown", { key: "?", bubbles: true, cancelable: true });

    document.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it("keeps selection on empty canvas and clears it with Escape", async () => {
    await openEditor(pageOf([{ id: "a", type: "text", props: { text: "Hello" }, layout: {} }]));
    await selectText("Hello");
    fireEvent.click(document.querySelector("[data-qubix-canvas]")!);
    expect(document.querySelector("[data-selected-frame]")).toBeTruthy();
    press("Escape");
    expect(document.querySelector("[data-selected-frame]")).toBeNull();
    press("Delete");
    expect(currentPage().blocks).toHaveLength(1);
  });

  it("respects local Escape handlers and leaves external fields alone", async () => {
    await openEditor(pageOf([{ id: "a", type: "text", props: { text: "Hello" }, layout: {} }]));
    await selectText("Hello");

    const input = document.createElement("input");

    document.body.append(input);
    input.focus();
    fireEvent.keyDown(input, { key: "Escape" });
    expect(document.activeElement).toBe(input);
    expect(document.querySelector("[data-selected-frame]")).toBeTruthy();
    document.querySelector("[data-qubix-embedded-ui]")!.append(input);
    input.focus();
    input.addEventListener("keydown", (event) => event.preventDefault(), { once: true });
    fireEvent.keyDown(input, { key: "Escape" });
    expect(document.querySelector("[data-selected-frame]")).toBeTruthy();
    fireEvent.keyDown(input, { key: "Escape" });
    expect(document.querySelector("[data-selected-frame]")).toBeNull();
    expect(document.activeElement).not.toBe(input);
    input.remove();
  });

  it("clears multiple selected blocks with one Escape", async () => {
    await openEditor(
      pageOf([
        { id: "a", type: "text", props: { text: "One" }, layout: {} },
        { id: "b", type: "text", props: { text: "Two" }, layout: {} },
      ]),
    );
    await selectText("One");
    fireEvent.click(screen.getByText("Two"), { metaKey: true });
    press("Escape");
    press("g", { metaKey: true });
    expect(currentPage().blocks).toHaveLength(2);
    expect(document.querySelector("[data-selected-frame]")).toBeNull();
  });

  it.each([
    { key: "g", modifier: { metaKey: true } },
    { key: "п", modifier: { ctrlKey: true, code: "KeyG" } },
  ])(
    "groups and ungroups with $key, keeping selection and single-step history",
    async ({ key, modifier }) => {
      const page = pageOf([
        { id: "a", type: "text", props: { text: "One" }, layout: {} },
        { id: "b", type: "text", props: { text: "Two" }, layout: {} },
      ]);

      await openEditor(page);
      await selectText("Two");
      fireEvent.click(screen.getByText("One"), modifier);

      press(key, modifier);

      const grouped = currentPage().blocks;

      expect(grouped).toEqual([expect.objectContaining({ type: "box", children: page.blocks })]);

      press(key.toUpperCase(), { ...modifier, shiftKey: true });
      expect(currentPage().blocks).toEqual(page.blocks);
      press(key, modifier);
      expect(currentPage().blocks).toHaveLength(1);

      press("z", modifier);
      expect(currentPage().blocks).toEqual(page.blocks);
      press("z", modifier);
      expect(currentPage().blocks).toEqual(grouped);
      press("z", { ...modifier, shiftKey: true });
      expect(currentPage().blocks).toEqual(page.blocks);
    },
  );

  it("duplicates, undoes, and redoes the selected block", async () => {
    await openEditor(pageOf([{ id: "a", type: "text", props: { text: "Hello" }, layout: {} }]));
    await selectText("Hello");

    press("d", { ctrlKey: true });
    await waitFor(() => expect(currentPage().blocks).toHaveLength(2));

    press("z", { ctrlKey: true });
    await waitFor(() => expect(currentPage().blocks).toHaveLength(1));

    press("z", { ctrlKey: true, shiftKey: true });
    await waitFor(() => expect(currentPage().blocks).toHaveLength(2));
  });

  it("deletes the selected block and ignores typing in an input", async () => {
    await openEditor(pageOf([{ id: "a", type: "text", props: { text: "Hello" }, layout: {} }]));
    await selectText("Hello");

    const input = document.createElement("input");

    document.body.append(input);
    input.focus();
    expect(fireEvent.keyDown(input, { key: "g", metaKey: true })).toBe(true);
    expect(fireEvent.keyDown(input, { key: "G", metaKey: true, shiftKey: true })).toBe(true);
    press("Backspace");
    expect(currentPage().blocks).toHaveLength(1);
    input.remove();

    await selectText("Hello");
    press("Delete");
    await waitFor(() => expect(currentPage().blocks).toHaveLength(0));
  });

  it("copies and pastes a block after the selection", async () => {
    await openEditor(pageOf([{ id: "a", type: "text", props: { text: "Hello" }, layout: {} }]));
    await selectText("Hello");
    press("c", { ctrlKey: true });
    await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalled());

    const copied = vi.mocked(navigator.clipboard.writeText).mock.calls[0]?.[0] ?? "";
    const paste = new Event("paste", { bubbles: true, cancelable: true });

    Object.defineProperty(paste, "clipboardData", {
      value: { getData: () => copied },
    });
    act(() => {
      document.dispatchEvent(paste);
    });
    await waitFor(() => expect(currentPage().blocks).toHaveLength(2));
    expect(currentPage().blocks[1]?.id).not.toBe("a");
  });

  it("moves selection with arrows and opens shortcut help", async () => {
    await openEditor(
      pageOf([
        { id: "a", type: "text", props: { text: "One" }, layout: {} },
        { id: "b", type: "text", props: { text: "Two" }, layout: {} },
      ]),
    );
    await selectText("One");
    press("ArrowDown");
    await waitFor(() =>
      expect(
        document.querySelector("[data-selected-frame]")?.getAttribute("data-overlay-for"),
      ).toBe("b"),
    );

    press("?");
    expect(await screen.findByRole("heading", { name: /keyboard shortcuts/i })).toBeTruthy();
    press("Escape");
    await waitFor(() =>
      expect(screen.queryByRole("heading", { name: /keyboard shortcuts/i })).toBeNull(),
    );

    expect(document.querySelector("[data-selected-frame]")).toBeTruthy();
    press("/", { ctrlKey: true, code: "Slash" });
    expect(await screen.findByRole("heading", { name: /keyboard shortcuts/i })).toBeTruthy();
    press("2", { ctrlKey: true, code: "Digit2" });
    await waitFor(() =>
      expect(screen.queryByRole("heading", { name: /keyboard shortcuts/i })).toBeNull(),
    );
    expect(await screen.findByPlaceholderText(/search components/i)).toBeTruthy();
  });
});
