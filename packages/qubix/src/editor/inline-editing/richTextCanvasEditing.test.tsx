import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StrictMode, useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { buildListEditableTextPath } from "../../integration/editableTextPath";
import { RichText } from "../../integration/RichText/RichText";
import { richTextCatalogProps } from "../../integration/RichText/types";
import { defineBlock, defineCatalog } from "../../runtime/blockCatalog";
import { field } from "../../schema/editorFields";
import { createEditorFromCatalog } from "../createEditorFromCatalog";

import { readTextTemplate, textPatch } from "./inlineTextEdit";

it("reads and writes the same template in nested list items", () => {
  const props = { groups: [{ items: [{ title: "Plain" }, { title: "Hello {{company}}" }] }] };
  const block = { id: "list", type: "list", layout: {}, props };
  const path = buildListEditableTextPath(["groups", "items"], "title", [0, 1]);

  expect(readTextTemplate(block, path)).toBe("Hello {{company}}");
  expect(textPatch(block, path, "Hi {{company}}")).toEqual({
    groups: [{ items: [{ title: "Plain" }, { title: "Hi {{company}}" }] }],
  });

  const plainPath = buildListEditableTextPath(["groups", "items"], "title", [0, 0]);

  expect(readTextTemplate(block, plainPath)).toBeUndefined();
});

const catalog = defineCatalog([
  defineBlock({
    type: "richText",
    name: "Rich text",
    component: RichText,
    props: richTextCatalogProps,
  }),
  defineBlock({
    type: "text",
    name: "Text",
    component: (props) => <p data-editable-text="text">{props.text}</p>,
    props: {
      text: field.text({ label: "Text", default: "Hello" }),
    },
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

function richTextContent() {
  return String(
    (currentPage().blocks[0]?.props as { content?: string } | undefined)?.content ?? "",
  );
}

async function openEditor() {
  render(
    <Harness
      initial={pageOf([
        {
          id: "rt",
          type: "richText",
          props: { content: "<p>Hello</p>" },
          layout: {},
        },
        { id: "other", type: "text", props: { text: "Other" }, layout: {} },
      ])}
    />,
  );

  await screen.findByRole("button", { name: /keyboard shortcuts/i });
}

function click(element: Element) {
  act(() => {
    element.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  });
}

async function openRichText() {
  click(screen.getByText("Hello"));

  return waitFor(
    () => {
      const node = document.querySelector<HTMLElement>(".ProseMirror");

      expect(node).toBeTruthy();

      return node!;
    },
    { timeout: 4000 },
  );
}

describe("rich text canvas editing", () => {
  it("keeps the desktop panel collapsed across block clicks until manually expanded", async () => {
    await openEditor();

    const panel = document.querySelector("[data-panel]");

    click(screen.getByTitle("Collapse"));
    click(screen.getByText("Other"));
    expect(panel).toHaveAttribute("data-collapsed", "true");
    await openRichText();
    expect(panel).toHaveAttribute("data-collapsed", "true");
    click(screen.getByTitle("Expand"));
    expect(panel).toHaveAttribute("data-collapsed", "false");
    expect(screen.getByTitle("Properties")).toHaveAttribute("aria-current", "true");
  });

  it("renders variables as text and opens the original rich text template", async () => {
    const page = pageOf([
      {
        id: "rt",
        type: "richText",
        layout: {},
        props: { content: "<p>Hello <strong>{{company}}</strong></p>" },
      },
    ]);

    render(<Harness initial={{ ...page, vars: { company: "<em>Qubix</em>" } }} />);
    await screen.findByRole("button", { name: /keyboard shortcuts/i });

    const label = screen.getByText("<em>Qubix</em>");

    expect(label.tagName).toBe("STRONG");
    click(label);
    await waitFor(
      () => expect(document.querySelector(".ProseMirror")?.textContent).toBe("Hello {{company}}"),
      { timeout: 4000 },
    );
    expect(richTextContent()).toContain("{{company}}");
  });

  it("opens TipTap on click, writes content, and commits on Escape", async () => {
    await openEditor();

    const prose = await openRichText();

    expect(prose.closest("[data-has-selection-frame]")).toBeTruthy();
    expect(document.querySelector("[data-rich-text-format-toolbar]")).toBeTruthy();

    act(() => {
      prose.focus();

      const clipboardData = new DataTransfer();

      clipboardData.setData("text/plain", "XYZ");
      prose.dispatchEvent(
        new ClipboardEvent("paste", {
          bubbles: true,
          cancelable: true,
          clipboardData,
        }),
      );
    });
    await waitFor(() => expect(richTextContent()).toContain("XYZ"));

    const bold = screen.getByRole("button", { name: "Bold" });

    act(() => {
      bold.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
      bold.click();
    });
    expect(document.querySelector(".ProseMirror")).toBeTruthy();

    fireEvent.keyDown(prose, { key: "Escape" });
    expect(document.querySelector("[data-selected-frame]")).toBeNull();
    await waitFor(() => expect(document.querySelector(".ProseMirror")).toBeNull());
    expect(richTextContent()).toContain("XYZ");
  });

  it("finishes plain text and clears selection on Escape", async () => {
    await openEditor();
    click(screen.getByText("Other"));

    const input = await waitFor(() => {
      const node = document.querySelector<HTMLElement>("[data-inline-input]");

      expect(node).toBeTruthy();
      expect(document.activeElement).toBe(node);

      return node!;
    });

    input.innerText = "Updated";
    fireEvent.input(input);
    fireEvent.keyDown(input, { key: "Escape" });
    expect(document.querySelector("[data-inline-input]")).toBeNull();
    expect(document.querySelector("[data-selected-frame]")).toBeNull();
    expect(currentPage().blocks[1]?.props).toMatchObject({ text: "Updated" });
  });

  it("still opens TipTap on double-click", async () => {
    await openEditor();

    act(() => {
      screen
        .getByText("Hello")
        .dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true }));
    });
    await waitFor(() => expect(document.querySelector(".ProseMirror")).toBeTruthy(), {
      timeout: 4000,
    });
  });

  it("closes TipTap when the edited block is no longer the active target", async () => {
    await openEditor();
    await openRichText();

    click(screen.getByRole("button", { name: "Layers" }));
    await waitFor(() => expect(document.querySelector(".ProseMirror")).toBeNull());

    await openRichText();
    click(screen.getByText("Other"));
    await waitFor(() => expect(document.querySelector(".ProseMirror")).toBeNull());
  });
});

it("on phones selects first, then edits without opening the sheet", async () => {
  const media = window.matchMedia.bind(window);
  const mock = vi
    .spyOn(window, "matchMedia")
    .mockImplementation((query) =>
      query.includes("pointer: coarse") ? ({ matches: true } as MediaQueryList) : media(query),
    );

  try {
    const view = render(
      <StrictMode>
        <Harness
          initial={pageOf([
            { id: "rt", type: "richText", props: { content: "<p>Hello</p>" }, layout: {} },
            { id: "other", type: "text", props: { text: "Other" }, layout: {} },
          ])}
        />
      </StrictMode>,
    );

    await screen.findByRole("button", { name: "Add" });

    const panel = document.querySelector("[data-panel]");

    expect(panel).toHaveAttribute("data-phone");
    click(screen.getByText("Other"));
    expect(panel).toHaveAttribute("data-collapsed", "true");
    expect(document.querySelector("[data-inline-input]")).toBeNull();
    click(screen.getByText("Other"));
    expect(document.querySelector("[data-inline-input]")).toBeTruthy();
    click(screen.getByText("Hello"));
    expect(document.querySelector(".ProseMirror")).toBeNull();
    await openRichText();
    expect(panel).toHaveAttribute("data-collapsed", "true");

    const toolbar = await waitFor(() => {
      const node = document.querySelector("[data-rich-text-format-toolbar]");

      expect(node).toBeTruthy();

      return node!;
    });

    expect(toolbar).toHaveAttribute("data-phone-toolbar");
    expect(toolbar.parentElement).toBe(panel);

    const phoneProse = document.querySelector<HTMLElement>(".ProseMirror");

    expect(phoneProse).toBeTruthy();
    expect(phoneProse?.closest("[data-has-selection-frame]")).toBeNull();
    expect(document.querySelector("[data-selected-frame]")).toBeNull();
    expect(screen.getByRole("button", { name: "Text style" })).toHaveTextContent("Paragraph");
    view.unmount();
  } finally {
    mock.mockRestore();
  }
});
