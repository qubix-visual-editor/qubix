import { expect, it } from "vitest";
import * as Y from "yjs";
import type { PageConfig, QubixNode } from "@qubix-editor/editor/validation";
import { readPage, writePage, type TextCodec } from "./codec";

const codec: TextCodec = {
  read: () => "",
  write: () => {},
};

function block(id: string, children: QubixNode[] = [], title = id): QubixNode {
  return { id, type: "container", layout: {}, props: { title }, children };
}

function page(...blocks: QubixNode[]): PageConfig {
  return { version: "1", blocks, modals: {} };
}

function merge(initial: PageConfig, left: PageConfig, right: PageConfig) {
  const first = new Y.Doc();

  const second = new Y.Doc();

  try {
    writePage(first, initial, codec);
    Y.applyUpdate(second, Y.encodeStateAsUpdate(first));

    writePage(first, left, codec);
    writePage(second, right, codec);

    Y.applyUpdate(first, Y.encodeStateAsUpdate(second));
    Y.applyUpdate(second, Y.encodeStateAsUpdate(first));

    const result = readPage(first, codec);

    expect(readPage(second, codec)).toEqual(result);

    return result;
  } finally {
    first.destroy();
    second.destroy();
  }
}

it("preserves concurrent property edits when reordering nested blocks", () => {
  const initial = page(block("parent", [block("a"), block("b")]));

  const reordered = page(block("parent", [block("b"), block("a")]));

  const edited = page(block("parent", [block("a", [], "updated"), block("b")]));

  expect(merge(initial, reordered, edited)).toEqual(
    page(block("parent", [block("b"), block("a", [], "updated")])),
  );
});

it("breaks concurrent parent cycles at the same block on both clients", () => {
  const initial = page(block("a"), block("b"));

  const left = page(block("a", [block("b")]));

  const right = page(block("b", [block("a")]));

  expect(merge(initial, left, right)).toEqual(left);
});
