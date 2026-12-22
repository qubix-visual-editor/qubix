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
