// @vitest-environment node
import { expect, it, vi } from "vitest";
import * as z from "zod/mini";

import { createEditorCore } from "../../core";

const hero = (id: string) => ({ id, type: "hero", layout: {}, props: { title: "{{brand}}" } });

function makeEditor() {
  return createEditorCore({
    catalog: [
      { type: "hero", schema: z.object({ title: z.string() }), defaultProps: { title: "" } },
      { type: "box", schema: z.object({}), defaultProps: {} },
    ],
    config: { vars: { brand: "Qubix" }, blocks: [hero("a"), hero("b"), hero("c")] },
  });
}

it("groups, edits and ungroups siblings in tree order with one notification per command", () => {
  const editor = makeEditor();
  const notify = vi.fn();

  editor.subscribe(notify);

  const box = editor.group(["b", "a"]);

  if (typeof box !== "string") {
    throw Error(box.error.message);
  }

  expect(editor.getConfig().blocks[0].children?.map((b) => b.id)).toEqual(["a", "b"]);
  expect(editor.patchMany(["a", "b"], (b) => ({ props: { title: b.id } }))).toBe(true);
  expect(notify).toHaveBeenCalledTimes(2);
  expect(editor.undo()).toBe(true);
  expect(editor.getConfig().blocks[0].children).toEqual([hero("a"), hero("b")]);
  expect(editor.ungroup(box)).toEqual(["a", "b"]);
  expect(editor.moveMany(["a", "b"], 1)).toBe(true);
  expect(editor.getConfig().blocks.map((b) => b.id)).toEqual(["c", "a", "b"]);

  const copies = editor.duplicateMany(["a", "b"]);

  if (!Array.isArray(copies)) {
    throw Error(copies.error.message);
  }

  expect(copies).toHaveLength(2);
  expect(editor.removeMany(copies)).toBe(true);
  expect(editor.getConfig().blocks).toHaveLength(3);
});

it("applies a document and variable changes atomically, including modal references", () => {
  const editor = makeEditor();
  const before = editor.getConfig();

  expect(
    editor.batch(() => {
      editor.applyConfig({ ...before, modals: { promo: { blocks: [hero("m")] } } });
      editor.saveVariable({ original: "brand", name: "company", value: "New" });
      editor.rename("a", "Header");
      editor.toggleVisibility("b", "mobile");
    }),
  ).toBe(true);

  const page = editor.getConfig();

  expect(page.vars).toEqual({ company: "New" });
  expect(page.blocks[0].layerTitle).toBe("Header");
  expect(page.blocks[1].layout.hidden).toEqual([false, true]);
  expect(page.modals.promo.blocks[0].props).toEqual({ title: "{{company}}" });
  expect(editor.undo()).toBe(true);
  expect(editor.getConfig()).toEqual(before);
  expect(editor.canUndo()).toBe(false);

  const snapshot = editor.getSnapshot();

  expect(
    editor.batch(() => {
      editor.removeVariable("brand");
      editor.patchMany(["a", "missing"], { layerTitle: "bad" });
    }),
  ).toMatchObject({ error: { code: "missing" } });
  expect(editor.applyConfig({ blocks: [hero("invalid"), hero("invalid")] })).toMatchObject({
    error: { code: "invalid" },
  });
  expect(editor.getSnapshot()).toBe(snapshot);
});

it("pastes, inserts templates and moves layers without browser dependencies", () => {
  const editor = makeEditor();
  const modalId = editor.createModal("Promo");

  if (typeof modalId !== "string") {
    throw Error(modalId.error.message);
  }

  const id = editor.paste(hero("a"), { modalId });

  if (typeof id !== "string") {
    throw Error(id.error.message);
  }

  expect(id).not.toBe("a");
  expect(editor.insertTemplate({ blocks: [hero("b")] }, { after: id })).toBe(true);
  expect(editor.getConfig().modals[modalId].blocks).toHaveLength(2);
  expect(editor.drop({ type: "layer", id: "a", ids: ["a"] }, { side: "after", id: "c" })).toBe("a");
  expect(editor.getConfig().blocks.map((b) => b.id)).toEqual(["b", "c", "a"]);
  expect(
    editor.drop({ type: "layer", id: "a", ids: ["a"] }, { side: "after", id, modalId }),
  ).toMatchObject({ error: { code: "invalid" } });
});

it("resolves the modal from the anchor and rejects conflicting positions atomically", () => {
  const editor = makeEditor();
  const modalId = editor.createModal("Promo");

  if (typeof modalId !== "string") {
    throw new Error(modalId.error.message);
  }

  const anchor = editor.paste(hero("a"), { modalId });

  if (typeof anchor !== "string") {
    throw new Error(anchor.error.message);
  }

  const inserted = editor.insert("hero", {}, { after: anchor });

  if ("error" in inserted) {
    throw new Error(inserted.error.message);
  }

  const blocks = editor.getConfig().modals[modalId].blocks;

  expect(blocks.map((block) => block.id)).toEqual([anchor, inserted.id]);

  const before = editor.getSnapshot();
  const result = editor.batch(() => {
    editor.rename(anchor, "Updated");
    editor.paste(hero("b"), { after: "a", modalId });
  });

  expect(result).toMatchObject({ error: { code: "missing" } });
  expect(editor.getSnapshot()).toBe(before);
});

it("inserts a section inside a selected container or before a child in one undo step", () => {
  const editor = makeEditor();
  const box = editor.group(["a", "b"]);

  if (typeof box !== "string") throw Error(box.error.message);

  const section = { blocks: [hero("template")] };

  expect(editor.insertTemplate(section, { id: box, side: "inside" })).toBe(true);

  const children = () => editor.getConfig().blocks[0].children?.map((node) => node.id);

  expect(children()).toEqual(["a", "b", expect.any(String)]);

  const previous = children();

  expect(editor.insertTemplate(section, { id: "a", side: "before" })).toBe(true);
  expect(children()?.slice(1)).toEqual(previous);
  editor.undo();
  expect(children()).toEqual(previous);
});
