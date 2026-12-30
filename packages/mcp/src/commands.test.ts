import { expect, it } from "vitest";
import * as Y from "yjs";
import { serializeCatalog } from "../../qubix/src/catalog/portable";
import { coreQubixNodesCatalog } from "../../qubix/src/integration/coreBlocks";
import { defineBlock } from "../../qubix/src/catalog/blockCatalog";
import { field, createSchemaFromFields } from "../../qubix/src/schema";
import { operation } from "./operation";
import { createBatchRunner } from "./commands";
import { codec, readPage, writePage } from "./document";

const page = { version: "1", blocks: [], modals: {} };
const hero = defineBlock({
  type: "hero",
  name: "Hero",
  props: {
    title: field.text({ label: "Title", default: "Hello" }),
    items: field.list({
      label: "Items",
      itemSchema: createSchemaFromFields({ key: field.text({ label: "Key", default: "" }) }),
      default: [],
    }),
  },
  createQubixNode: () => ({ layout: { alignment: ["center"] } }),
});
const tabs = defineBlock({
  type: "tabs",
  name: "Tabs",
  props: {},
  defaultChildren: (create) => [create("box"), create("box")],
});
const meta = serializeCatalog([...coreQubixNodesCatalog, hero, tabs] as Parameters<
  typeof serializeCatalog
>[0]);
const runBatch = createBatchRunner(meta);

it("restores nested defaults and validates the whole batch", () => {
  const { page: next } = runBatch(page, [
    { op: "insert", type: "hero" },
    { op: "insert", type: "tabs" },
    { op: "insert", type: "tabs" },
  ]);

  expect(next.blocks[0].layout.alignment).toEqual(["center"]);
  expect(next.blocks[1].children).toHaveLength(2);
  expect(next.blocks[2].children?.[0].id).not.toBe(next.blocks[1].children?.[0].id);
  expect(() =>
    runBatch(page, [
      { op: "insert", type: "hero" },
      { op: "insert", type: "hero", props: { items: [{ key: 34 }] } },
    ]),
  ).toThrow();
  expect(page.blocks).toHaveLength(0);
});

it("restricts whole-page replacement and supports rebuilding with references", () => {
  for (const op of ["setConfig", "applyConfig", "undo", "redo"]) {
    expect(operation.safeParse({ op }).success).toBe(false);
  }

  expect(operation.safeParse({ op: "insertTemplate", templateId: "a", kind: "page" }).success).toBe(
    false,
  );

  const start = runBatch(page, [
    { op: "createModal", title: "Contact" },
    { op: "saveVariable", name: "color", value: "red" },
    { op: "insert", type: "hero" },
  ]).page;
  const { page: next, refs } = runBatch(start, [
    { op: "removeMany", ids: [start.blocks[0].id] },
    { op: "insert", type: "box", ref: "section" },
    { op: "insert", type: "text", inside: "$section", props: { text: "Hello" } },
  ]);

  expect(next.blocks[0].id).toBe(refs.section);
  expect(next.blocks[0].children?.[0].props).toMatchObject({ text: "Hello" });
  expect(next.vars).toEqual(start.vars);
  expect(next.modals).toEqual(start.modals);
});

it("sanitizes HTML and preserves rich text through Yjs without globals", () => {
  const doc = new Y.Doc();
  const html =
    '<p><strong>Hello</strong> <a href="https://example.com">link</a><script>bad()</script></p>';
  const next = runBatch(page, [{ op: "insert", type: "richText", props: { content: html } }]).page;

  writePage(doc, next, codec);

  const first = readPage(doc, codec);

  expect(first.blocks[0].props.content).toContain("<strong>Hello</strong>");
  expect(first.blocks[0].props.content).toContain("https://example.com");
  expect(first.blocks[0].props.content).not.toContain("bad()");
  writePage(doc, runBatch(first, [{ op: "insert", type: "hero" }]).page, codec);
  expect(readPage(doc, codec).blocks[0]).toEqual(first.blocks[0]);
  doc.destroy();
});

it("builds responsive sections and limits templates to sections", () => {
  const custom = {
    ...meta,
    templates: [
      {
        id: "section",
        title: "Cover",
        blocks: runBatch(page, [{ op: "insert", type: "hero" }]).page.blocks,
      },
    ],
  };
  const { page: next } = createBatchRunner(custom)(page, [
    { op: "insertTemplate", templateId: "section" },
    { op: "insert", type: "box", props: { direction: ["row", "column"] }, ref: "cards" },
    ...["Basic", "Pro", "Team"].map((text) => ({
      op: "insert" as const,
      type: "text",
      props: { text },
      inside: "$cards",
    })),
    { op: "patch", id: "$cards", changes: { layout: { paddingTop: ["24px", "8px"] } } },
  ]);

  expect(next.blocks[0].type).toBe("hero");
  expect(next.blocks[1].children?.map((b) => b.props)).toMatchObject([
    { text: "Basic" },
    { text: "Pro" },
    { text: "Team" },
  ]);
  expect(next.blocks[1].layout.paddingTop).toEqual(["24px", "8px"]);
  expect(() =>
    createBatchRunner(custom)(page, [
      { op: "insert", type: "box", props: { direction: ["diagonal"] } },
    ]),
  ).toThrow();
});

it("isolates references and discards failed edits when reusing the runner", () => {
  const insert = { op: "insert", type: "box", ref: "section" } as const;
  const first = runBatch(page, [insert]);
  const child = { op: "insert", type: "hero", inside: "$section" } as const;

  expect(() => runBatch(first.page, [child])).toThrow("Unresolved reference");
  expect(() => runBatch(first.page, [insert, insert])).toThrow("Invalid reference");

  const next = runBatch(first.page, [insert, child]);

  expect(next.page.blocks).toHaveLength(2);
  expect(next.refs.section).not.toBe(first.refs.section);
  expect(next.page.blocks[1].children).toHaveLength(1);
});

it("repairs a portable-invalid page and still rejects an invalid result", () => {
  const invalid = {
    version: "1",
    modals: {},
    blocks: [{ id: "a", type: "hero", layout: {}, props: { title: 2, items: [] } }],
  };

  expect(() => runBatch(invalid, [{ op: "insert", type: "hero" }])).toThrow();
  expect(
    runBatch(invalid, [{ op: "update", id: "a", props: { title: "Fixed" } }]).page.blocks[0],
  ).toMatchObject({ props: { title: "Fixed" } });
});

it("tracks created blocks and resolved edit targets without selecting modals", () => {
  const start = runBatch(page, [{ op: "insert", type: "hero", ref: "first" }]);
  const next = runBatch(start.page, [
    { op: "createModal", title: "Details" },
    { op: "insert", type: "hero", ref: "second" },
    { op: "update", id: "$second", props: { title: "Preview" } },
    { op: "rename", id: start.refs.first, title: "Intro" },
  ]);

  expect(start.affected).toEqual([start.refs.first]);
  expect(next.affected).toEqual([next.refs.second, start.refs.first]);
});
