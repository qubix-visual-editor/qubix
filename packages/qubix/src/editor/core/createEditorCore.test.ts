// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import * as z from "zod/mini";

import { createEditorCore } from "../../core";

import type { QubixNode } from "../../validation";

type Hero = QubixNode<"hero", { title: string }>;

const make = () =>
  createEditorCore<Hero>({
    catalog: [
      { type: "hero", schema: z.object({ title: z.string() }), defaultProps: { title: "Hello" } },
    ],
    config: { blocks: [] },
  });

describe("headless core", () => {
  it("accepts a data-only catalog and an empty untyped document", () => {
    const editor = createEditorCore({
      catalog: [
        { type: "hero", schema: z.object({ title: z.string() }), defaultProps: { title: "Title" } },
      ],
      config: { blocks: [] },
    });
    const hero = editor.insert("hero", { title: "Initial" });

    if ("error" in hero) throw Error(hero.error.message);

    expect(editor.update(hero.id, { title: "Updated" })).toBe(true);
    expect(
      editor.patch(hero.id, { layerTitle: "Header", attrs: [{ key: "data-test", value: "hero" }] }),
    ).toBe(true);
    expect(editor.getConfig().blocks[0].layerTitle).toBe("Header");
    expect(editor.getConfig().blocks[0].attrs).toEqual([{ key: "data-test", value: "hero" }]);
  });
  it("notifies once per change and groups consecutive typing operations", () => {
    expect(typeof window).toBe("undefined");

    const editor = make();
    const notify = vi.fn();
    const unsubscribe = editor.subscribe(notify);
    const a = editor.insert("hero");

    if ("error" in a) throw Error(a.error.message);

    expect(a.props.title).toBe("Hello");

    const state = editor.getSnapshot();

    expect(editor.getSnapshot()).toBe(state);
    editor.update(a.id, { title: "H" }, "title");
    editor.update(a.id, { title: "Hi" }, "title");
    expect(notify).toHaveBeenCalledTimes(3);
    unsubscribe();
    editor.undo();
    expect(editor.getConfig()).toEqual(state.config);
    editor.redo();
    expect(editor.getConfig().blocks[0].props.title).toBe("Hi");
    expect(notify).toHaveBeenCalledTimes(3);
    editor.dispose();
    expect(editor.remove(a.id)).toMatchObject({ error: { code: "disposed" } });
  });
  it("validates atomically and resets history only for an external replacement", () => {
    const editor = make();

    editor.insert("hero");

    const state = editor.getSnapshot();
    const id = state.config.blocks[0].id;

    expect(editor.patch(id, { props: { title: 123 } })).toMatchObject({
      error: { code: "invalid" },
    });
    expect(editor.duplicate("missing")).toMatchObject({ error: { code: "missing" } });
    expect(editor.getSnapshot()).toBe(state);
    editor.setConfig(editor.getConfig());
    expect(editor.canUndo()).toBe(true);
    editor.setConfig({ blocks: [] });
    expect(editor.canUndo()).toBe(false);
    expect(editor.canRedo()).toBe(false);
  });
  it("edits modal trees and applies sibling moves", () => {
    const editor = make();
    const id = editor.createModal("Discount");

    if (typeof id !== "string") throw Error(id.error.message);

    editor.insert("hero", {}, { modalId: id });

    const first = editor.getConfig().modals[id].blocks[0];

    editor.duplicate(first.id);
    editor.move(first.id, 1);
    expect(editor.getConfig().modals[id].blocks[1].id).toBe(first.id);
    editor.remove(first.id);
    editor.renameModal(id, "Promo");
    editor.removeModal(id);
    editor.undo();
    expect(editor.getConfig().modals[id].title).toBe("Promo");
    expect(editor.getConfig().modals[id].blocks).toHaveLength(1);
    editor.clearHistory();
    expect(editor.canRedo()).toBe(false);
  });
  it("retains the last 50 edits and clears redo after a new command", () => {
    const editor = make();

    for (let i = 0; i < 51; i++) editor.insert("hero");

    for (let i = 0; i < 50; i++) editor.undo();
    expect(editor.getConfig().blocks).toHaveLength(1);
    expect(editor.canUndo()).toBe(false);
    editor.insert("hero");
    expect(editor.canRedo()).toBe(false);
  });
});

describe("headless batch", () => {
  it("validates only the final draft and publishes one undoable change", () => {
    const check = vi.fn(() => true);
    const editor = createEditorCore<Hero>({
      catalog: [
        {
          type: "hero",
          schema: z.object({ title: z.string().check(z.refine(check)) }),
          defaultProps: { title: "Hello" },
        },
      ],
      config: { blocks: [] },
    });
    const before = editor.getSnapshot();
    const notify = vi.fn(() => editor.getConfig());

    editor.subscribe(notify);

    const result = editor.batch(() => {
      const modalId = editor.createModal("Promo");

      if (typeof modalId !== "string") throw Error(modalId.error.message);

      const hero = editor.insert("hero", {}, { modalId });

      if ("error" in hero) throw Error(hero.error.message);

      editor.patch(hero.id, { props: { title: 123 } });
      editor.update(hero.id, { title: "Final" });
      expect(editor.getConfig().modals[modalId].blocks[0].props.title).toBe("Final");
      expect(editor.getSnapshot()).toBe(before);
      expect(check).not.toHaveBeenCalled();
    });

    expect(result).toBe(true);
    expect(check).toHaveBeenCalledTimes(1);

    const after = editor.getConfig();

    expect(notify).toHaveBeenCalledTimes(1);
    expect(notify).toHaveReturnedWith(after);
    expect(editor.undo()).toBe(true);
    expect(editor.getConfig()).toEqual(before.config);
    expect(editor.canUndo()).toBe(false);
    expect(editor.redo()).toBe(true);
    expect(editor.getConfig()).toEqual(after);
  });

  it("preserves redo on ignored command errors or invalid final props", () => {
    const editor = make();

    editor.insert("hero");
    editor.insert("hero");
    editor.undo();

    const before = editor.getSnapshot();
    const id = before.config.blocks[0].id;
    const notify = vi.fn();

    editor.subscribe(notify);

    const missing = editor.batch(() => {
      editor.duplicate(id);
      editor.remove("missing");
      editor.remove(id);
    });

    expect(missing).toMatchObject({ error: { code: "missing" } });

    const invalid = editor.batch(() => {
      editor.createModal();
      editor.patch(id, { props: { title: 42 } });
    });

    expect(invalid).toMatchObject({ error: { code: "invalid" } });
    expect(editor.getSnapshot()).toBe(before);
    expect(notify).not.toHaveBeenCalled();
    expect(editor.redo()).toBe(true);
    expect(editor.getConfig().blocks).toHaveLength(2);
  });

  it("discards drafts on exceptions and rejects session changes and async callbacks", () => {
    const editor = make();
    const before = editor.getSnapshot();

    expect(editor.batch(() => {})).toMatchObject({ error: { code: "unchanged" } });
    expect(() =>
      editor.batch(() => {
        editor.insert("hero");

        throw Error("cancel");
      }),
    ).toThrow("cancel");

    for (const command of [
      editor.undo,
      editor.redo,
      editor.clearHistory,
      editor.dispose,
      () => editor.setConfig({ blocks: [] }),
      () => editor.batch(() => {}),
    ]) {
      const result = editor.batch(() => {
        editor.insert("hero");
        command();
      });

      expect(result).toMatchObject({ error: { code: "invalid" } });
    }

    // @ts-expect-error Async callbacks are also rejected for JavaScript callers.
    expect(editor.batch(async () => {})).toMatchObject({ error: { code: "invalid" } });
    expect(editor.getSnapshot()).toBe(before);
    expect(editor.insert("hero")).toHaveProperty("id");
    editor.dispose();

    const run = vi.fn();

    expect(editor.batch(run)).toMatchObject({ error: { code: "disposed" } });
    expect(run).not.toHaveBeenCalled();
  });
});

describe("patch children", () => {
  const node = (id: string): Hero => ({ id, type: "hero", layout: {}, props: { title: id } });

  const setup = (slot = false) =>
    createEditorCore<Hero>({
      catalog: [
        {
          type: "hero",
          schema: z.object({ title: z.string() }),
          defaultProps: { title: "Hero" },
          editor: slot ? { slot: { titlePrefix: "Item" } } : undefined,
        },
      ],
      config: {
        blocks: [{ ...node("parent"), children: [node("old")] }, node("sibling")],
        modals: { promo: { blocks: [node("modal")] } },
      },
    });

  it("replaces nested children and props in one history step, then clears the container", () => {
    const editor = setup();
    const before = editor.getConfig();
    const children = [{ ...node("new"), children: [node("old")] }];
    const notify = vi.fn();

    editor.subscribe(notify);
    expect(editor.patch("parent", { children, props: { title: "Changed" } })).toBe(true);

    const after = editor.getConfig();

    expect(after.blocks[0]).toMatchObject({ children, props: { title: "Changed" } });
    expect(notify).toHaveBeenCalledTimes(1);
    expect(editor.undo()).toBe(true);
    expect(editor.getConfig()).toEqual(before);
    expect(editor.redo()).toBe(true);
    expect(editor.getConfig()).toEqual(after);
    expect(editor.patch("new", { children: [] })).toBe(true);
    expect(editor.getConfig().blocks[0].children?.[0].children).toEqual([]);
    expect(editor.patch("parent", { layerTitle: "Title" })).toBe(true);
    expect(editor.getConfig().blocks[0].children?.[0].id).toBe("new");
  });

  it("accepts a catalog slot without existing children and rejects leaves", () => {
    const editor = setup(true);

    expect(editor.patch("modal", { children: [node("child")] })).toBe(true);
    expect(editor.getConfig().modals.promo.blocks[0].children?.[0].id).toBe("child");
    expect(setup().patch("sibling", { children: [] })).toMatchObject({
      error: { code: "invalid" },
    });
  });

  it.each(["parent", "sibling", "modal", "new"])("rejects nested ID conflict with %s", (id) => {
    const editor = setup();
    const before = editor.getSnapshot();
    const children = [{ ...node("new"), children: [node(id)] }];

    expect(editor.patch("parent", { children })).toMatchObject({ error: { code: "invalid" } });
    expect(editor.getSnapshot()).toBe(before);
  });

  it("validates nested props without publishing partial changes", () => {
    const editor = setup();
    const before = editor.getSnapshot();
    const children = [{ ...node("new"), children: [{ ...node("bad"), props: { title: 1 } }] }];

    expect(editor.patch("parent", { children })).toMatchObject({ error: { code: "invalid" } });
    expect(editor.getSnapshot()).toBe(before);
  });

  it("checks the draft and rolls back an ignored conflict without clearing redo", () => {
    const editor = setup();

    editor.remove("sibling");
    editor.undo();

    const before = editor.getSnapshot();
    const notify = vi.fn();

    editor.subscribe(notify);

    const result = editor.batch(() => {
      editor.patch("parent", { children: [{ ...node("new"), children: [] }] });
      editor.patch("new", { children: [node("new")] });
    });

    expect(result).toMatchObject({ error: { code: "invalid" } });
    expect(editor.getSnapshot()).toBe(before);
    expect(editor.canRedo()).toBe(true);
    expect(notify).not.toHaveBeenCalled();
  });
});

it("validates, saves, undoes and removes optional styles", () => {
  const editor = make();
  const node = editor.insert("hero");

  if ("error" in node) throw Error(node.error.message);

  expect(editor.patch(node.id, { styles: { borderRadius: [16, null] } })).toBe(true);
  expect(editor.patch(node.id, { styles: { opacity: [2] } })).toMatchObject({
    error: { code: "invalid" },
  });

  editor.undo();
  expect(editor.getConfig().blocks[0].styles).toBeUndefined();

  editor.redo();
  expect(JSON.parse(JSON.stringify(editor.getConfig())).blocks[0].styles).toEqual({
    borderRadius: [16, null],
  });

  editor.patch(node.id, { styles: { borderRadius: undefined } });
  expect(editor.getConfig().blocks[0]).not.toHaveProperty("styles");
});
