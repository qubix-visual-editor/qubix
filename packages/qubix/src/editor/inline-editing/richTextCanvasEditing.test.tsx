import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { RichText } from "../../integration/RichText/RichText";
import { richTextCatalogProps } from "../../integration/RichText/types";
import { defineBlock, defineCatalog } from "../../runtime/blockCatalog";
import { field } from "../../schema/editorFields";
import { createEditorFromCatalog } from "../createEditorFromCatalog";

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
  it("opens TipTap on click, writes content, and commits on Escape", async () => {
    await openEditor();

    const prose = await openRichText();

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
    fireEvent.doubleClick(screen.getByText("Other"));
    const input = document.querySelector<HTMLElement>("[data-inline-input]")!;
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
