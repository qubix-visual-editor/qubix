import { it, expect, vi } from "vitest";
import * as Y from "yjs";
import {
  createPageConfigValidatorFromCatalog,
  defineBlock,
  type DocumentCatalogItem,
} from "@qubix-editor/editor/catalog";
import { field } from "@qubix-editor/editor/schema";
import { encodePage, readPage, writePage } from "../document/codec";
import { createReplica } from "./replica";
import type { Repair } from "./repair";

it("keeps a readable invalid replica connected for manual or remote repair", () => {
  const codec = { read: () => "", write: () => {} };

  const validate = createPageConfigValidatorFromCatalog({
    catalog: [
      defineBlock({
        type: "card",
        name: "Card",
        props: { title: field.text({ label: "Title", default: "abc" }) },
      }) as DocumentCatalogItem,
    ],
  });

  const applyRemote = vi.fn((page) => validate(page).success);

  const invalid = vi.fn();

  const repairs: (Repair | undefined)[] = [];

  const replica = createReplica(
    { applyRemote, validateRemote: validate, notify: vi.fn(), attach: () => () => {} },
    codec,
    invalid,
    () => {},
    (r) => repairs.push(r),
  );

  const page = {
    version: "1",
    modals: {},
    blocks: [
      { id: "a", type: "card", layout: {}, props: { title: 2 } },
      { id: "b", type: "card", layout: {}, props: { title: "keep" } },
    ],
  };

  Y.applyUpdate(replica.doc, encodePage(page, codec));

  const setAwarenessField = vi.fn();

  replica.sync({ setAwarenessField, document: replica.doc } as unknown as Parameters<
    typeof replica.sync
  >[0]);
  expect(invalid).not.toHaveBeenCalled();
  expect(setAwarenessField).toHaveBeenCalledWith(
    "validation",
    expect.objectContaining({ status: "invalid" }),
  );
  expect(repairs.at(-1)?.blocks.map((b) => b.id)).toEqual(["a"]);
  expect(
    repairs.at(-1)?.apply({
      a: JSON.stringify({ id: "a", type: "card", layout: {}, props: { title: 4 } }),
    }),
  ).toBeTruthy();
  repairs.at(-1)?.apply({
    a: JSON.stringify({ id: "a", type: "card", layout: {}, props: { title: "fixed" } }),
  });
  expect(repairs.at(-1)).toBeUndefined();
  expect(readPage(replica.doc, codec).blocks.map((b) => b.props.title)).toEqual(["fixed", "keep"]);
  writePage(replica.doc, page, codec);
  expect(repairs.at(-1)).toBeDefined();
  writePage(replica.doc, { ...page, blocks: page.blocks.slice(1) }, codec);
  expect(repairs.at(-1)).toBeUndefined();
  expect(setAwarenessField).toHaveBeenLastCalledWith(
    "validation",
    expect.objectContaining({ status: "valid" }),
  );
  replica.dispose();
});

it("repairs layout errors, removes a broken block and accepts page-level JSON", () => {
  const codec = { read: () => "", write: () => {} };

  const catalogValidate = createPageConfigValidatorFromCatalog({
    catalog: [
      defineBlock({
        type: "card",
        name: "Card",
        props: { title: field.text({ label: "Title", default: "abc" }) },
      }) as DocumentCatalogItem,
    ],
  });

  const validate = ((page) => {
    if (page.version !== "1") {
      return { success: false, error: { issues: [{ path: ["version"], message: "Bad version" }] } };
    }

    return catalogValidate(page);
  }) as typeof catalogValidate;

  const applyRemote = vi.fn((page) => validate(page).success);

  const repairs: (Repair | undefined)[] = [];

  const replica = createReplica(
    { applyRemote, validateRemote: validate, notify: vi.fn(), attach: () => () => {} },
    codec,
    vi.fn(),
    () => {},
    (r) => repairs.push(r),
  );

  const page = {
    version: "1",
    modals: {},
    blocks: [
      { id: "a", type: "card", layout: { paddingTop: 8 as never }, props: { title: "keep" } },
      { id: "b", type: "missing", layout: {}, props: { title: "gone" } },
    ],
  };

  Y.applyUpdate(replica.doc, encodePage(page, codec));
  replica.sync({ setAwarenessField: vi.fn(), document: replica.doc } as unknown as Parameters<
    typeof replica.sync
  >[0]);

  expect(repairs.at(-1)?.blocks.map((b) => b.id)).toEqual(["a", "b"]);
  expect(
    repairs.at(-1)?.apply({
      a: JSON.stringify({ id: "a", type: "card", layout: {}, props: { title: "keep" } }),
      b: JSON.stringify(page.blocks[1]),
    }),
  ).toBeTruthy();
  expect(repairs.at(-1)?.blocks.map((b) => b.id)).toEqual(["b"]);
  repairs.at(-1)?.remove("b");
  expect(repairs.at(-1)).toBeUndefined();
  expect(readPage(replica.doc, codec).blocks.map((b) => b.id)).toEqual(["a"]);

  writePage(
    replica.doc,
    { version: "2", modals: {}, blocks: readPage(replica.doc, codec).blocks },
    codec,
  );
  expect(repairs.at(-1)?.page?.version).toBe("2");
  repairs
    .at(-1)
    ?.apply(
      {},
      JSON.stringify({ version: "1", modals: {}, blocks: readPage(replica.doc, codec).blocks }),
    );
  expect(repairs.at(-1)).toBeUndefined();
  expect(readPage(replica.doc, codec).version).toBe("1");
  replica.dispose();
});
