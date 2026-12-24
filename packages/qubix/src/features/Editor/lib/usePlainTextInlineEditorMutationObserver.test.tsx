import { fireEvent, screen, waitFor } from "@testing-library/dom";
import { cleanup, render } from "@testing-library/react";
import { type EventPayload } from "effector";
import { useEffect, useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { buildListEditableTextPath } from "@/integration/editableTextPath";
import { type QubixNode } from "@/validation";

import { frameChanged, frameSelected } from "../models";

import { usePlainTextInlineEditorMutationObserver } from "./usePlainTextInlineEditorMutationObserver";

const mockPageBlockTree = vi.hoisted(() => ({ blocks: [] as QubixNode[] }));

vi.mock("./usePageBlockTreeGetter", () => ({
  usePageBlockTreeGetter: () => ({
    getNodes: () => mockPageBlockTree.blocks,
  }),
}));

function createButtonBlock(text = "Buy"): Extract<QubixNode, { type: "button" }> {
  return {
    id: "button-1",
    type: "button",
    props: { text, link: { href: "#" } },
    layout: {},
  } as Extract<QubixNode, { type: "button" }>;
}

function createAdvantagesBlock(): QubixNode {
  return {
    id: "button-1",
    type: "advantages",
    props: {
      options: [
        { title: "Feature A", description: "First" },
        { title: "Feature B", description: "Second" },
      ],
    },
    layout: {},
  } as QubixNode;
}

function watchFrameChanges() {
  const updates: EventPayload<typeof frameChanged>[] = [];
  const unwatch = frameChanged.watch((payload) => updates.push(payload));

  return { updates, unwatch };
}

function createFooterBlock(): QubixNode {
  return {
    id: "button-1",
    type: "shadcnFooter",
    props: {
      columns: [
        {
          title: "Product",
          links: [
            { label: "Features", href: "#" },
            { label: "Pricing", href: "#" },
          ],
        },
      ],
    },
    layout: {},
  } as QubixNode;
}

function RootInlineEditorTest({
  blocks,
  enabled = true,
  showEditable = true,
  editableProp = "text",
  initialText = "Buy",
  previewDevice,
}: {
  blocks: QubixNode[];
  enabled?: boolean;
  showEditable?: boolean;
  editableProp?: string;
  initialText?: string;
  previewDevice?: "desktop" | "mobile";
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mockPageBlockTree.blocks = blocks;
  }, [blocks]);

  usePlainTextInlineEditorMutationObserver({
    rootRef,
    enabled,
    changeFrame: frameChanged,
    selectFrame: frameSelected,
  });

  const content = (
    <div data-qubix-node-id="button-1">
      {showEditable && <span data-editable-text={editableProp}>{initialText}</span>}
    </div>
  );

  return (
    <div ref={rootRef}>
      {previewDevice ? <div data-preview-device={previewDevice}>{content}</div> : content}
    </div>
  );
}

afterEach(() => {
  mockPageBlockTree.blocks = [];
  cleanup();
});

describe("usePlainTextInlineEditorMutationObserver", () => {
  it("enables contentEditable for matching elements that are already mounted in root", () => {
    render(<RootInlineEditorTest blocks={[createButtonBlock()]} />);

    expect(screen.getByText("Buy")).toHaveAttribute("contenteditable", "plaintext-only");
  });

  it("does not enable contentEditable when disabled", () => {
    render(<RootInlineEditorTest blocks={[createButtonBlock()]} enabled={false} />);

    expect(screen.getByText("Buy")).not.toHaveAttribute("contenteditable");
  });

  it("enables contentEditable for matching elements added after initial render", async () => {
    const block = createButtonBlock();
    const { rerender } = render(<RootInlineEditorTest blocks={[block]} showEditable={false} />);

    rerender(<RootInlineEditorTest blocks={[block]} />);

    await waitFor(() => {
      expect(screen.getByText("Buy")).toHaveAttribute("contenteditable", "plaintext-only");
    });
  });

  it("keeps the observer mounted and uses the latest block tree on save", async () => {
    const initialBlock = createButtonBlock();
    const { updates, unwatch } = watchFrameChanges();
    const { rerender } = render(
      <RootInlineEditorTest blocks={[initialBlock]} showEditable={false} />,
    );

    rerender(<RootInlineEditorTest blocks={[createButtonBlock("Updated text")]} />);

    const editable = await screen.findByText("Buy");
    editable.textContent = "New text";
    fireEvent.blur(editable);
    unwatch();

    expect(updates).toEqual([
      {
        id: "button-1",
        type: "button",
        props: { text: "New text" },
      },
    ]);
  });

  it("does not save changes when matching block is unavailable", () => {
    const { updates, unwatch } = watchFrameChanges();

    render(<RootInlineEditorTest blocks={[]} />);

    const editable = screen.getByText("Buy");
    editable.textContent = "New text";
    fireEvent.blur(editable);
    unwatch();

    expect(updates).toEqual([]);
  });

  it("selects the containing block on focus", () => {
    const selectedIds: string[] = [];
    const unwatch = frameSelected.watch((id) => selectedIds.push(id));

    render(<RootInlineEditorTest blocks={[createButtonBlock()]} />);

    const editable = screen.getByText("Buy");
    fireEvent.focus(editable);
    unwatch();

    expect(selectedIds).toEqual(["button-1"]);
  });

  it("saves plain text changes on blur", () => {
    const { updates, unwatch } = watchFrameChanges();

    render(<RootInlineEditorTest blocks={[createButtonBlock()]} />);

    const editable = screen.getByText("Buy");
    editable.textContent = "  New text  ";
    fireEvent.blur(editable);
    unwatch();

    expect(updates).toEqual([
      {
        id: "button-1",
        type: "button",
        props: { text: "New text" },
      },
    ]);
  });

  it("saves list item field changes on blur", () => {
    const { updates, unwatch } = watchFrameChanges();

    render(
      <RootInlineEditorTest
        blocks={[createAdvantagesBlock()]}
        editableProp={buildListEditableTextPath("options", "title", 0)}
        initialText="Feature A"
      />,
    );

    const editable = screen.getByText("Feature A");
    editable.textContent = "Updated feature";
    fireEvent.blur(editable);
    unwatch();

    expect(updates).toEqual([
      {
        id: "button-1",
        type: "advantages",
        props: {
          options: [
            { title: "Updated feature", description: "First" },
            { title: "Feature B", description: "Second" },
          ],
        },
      },
    ]);
  });

  it("saves nested list item field changes on blur", () => {
    const { updates, unwatch } = watchFrameChanges();

    render(
      <RootInlineEditorTest
        blocks={[createFooterBlock()]}
        editableProp={buildListEditableTextPath(["columns", "links"], "label", [0, 1])}
        initialText="Pricing"
      />,
    );

    const editable = screen.getByText("Pricing");
    editable.textContent = "Plans";
    fireEvent.blur(editable);
    unwatch();

    expect(updates).toEqual([
      {
        id: "button-1",
        type: "shadcnFooter",
        props: {
          columns: [
            {
              title: "Product",
              links: [
                { label: "Features", href: "#" },
                { label: "Plans", href: "#" },
              ],
            },
          ],
        },
      },
    ]);
  });
});
