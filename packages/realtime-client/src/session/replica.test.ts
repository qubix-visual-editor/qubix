import { expect, it, vi } from "vitest";
import * as Y from "yjs";
import { encodePage, readPage } from "../document/codec";
import type { Api } from "../types";
import { createReplica } from "./replica";

const codec = { read: () => "", write: () => {} };

const initial = encodePage(
  {
    version: "1",
    modals: {},
    blocks: [{ id: "a", type: "container", props: { title: "start", color: "red" }, layout: {} }],
  },
  codec,
);

function client() {
  let binding!: Parameters<Api["attach"]>[0];

  const notify = vi.fn();

  const invalid = vi.fn();

  const replica = createReplica(
    {
      attach(value) {
        binding = value;

        return () => {};
      },
      applyRemote(page) {
        return typeof page.blocks[0]?.props?.title === "string";
      },
      notify,
    },
    codec,
    invalid,
    () => {},
  );

  Y.applyUpdate(replica.doc, initial);
  replica.sync({} as Parameters<typeof replica.sync>[0]);

  const props = () => readPage(replica.doc, codec).blocks[0].props;

  function edit(changes: Record<string, string>, grouped = false) {
    const prev = readPage(replica.doc, codec);

    const next = structuredClone(prev);

    Object.assign(next.blocks[0].props, changes);
    binding.commit(prev, next, grouped);
  }

  return { ...replica, binding, notify, invalid, props, edit };
}

function pair() {
  const a = client();

  const b = client();

  function sync() {
    Y.applyUpdate(a.doc, Y.encodeStateAsUpdate(b.doc));
    Y.applyUpdate(b.doc, Y.encodeStateAsUpdate(a.doc));
    expect(a.props()).toEqual(b.props());
    expect(a.props().title).toBeTypeOf("string");
    expect(a.invalid).not.toHaveBeenCalled();
    expect(b.invalid).not.toHaveBeenCalled();
  }

  return { a, b, sync };
}

it.each(["winner", "loser", "both"])(
  "skips conflicting undo by %s without disconnecting",
  (mode) => {
    const { a, b, sync } = pair();

    a.edit({ title: "a" });
    b.edit({ title: "b" });
    sync();

    const before = a.props();

    const [winner, loser] = before.title === "a" ? [a, b] : [b, a];

    if (mode !== "loser") {
      winner.binding.undo();
    }

    if (mode !== "winner") {
      loser.binding.undo();
    }

    sync();
    expect(a.props()).toEqual(before);
    expect(winner.notify).toHaveBeenCalledTimes(mode === "loser" ? 0 : 1);
    expect(loser.notify).toHaveBeenCalledTimes(mode === "winner" ? 0 : 1);
    winner.edit({ title: "next" });
    sync();
    expect(b.props().title).toBe("next");
  },
);

it("does not fall through to an earlier step when a grouped edit is superseded", () => {
  const { a, b, sync } = pair();

  a.edit({ color: "blue" });
  a.edit({ title: "local" });
  a.edit({ title: "grouped" }, true);
  sync();
  b.edit({ title: "remote" });
  sync();
  a.binding.undo();
  sync();
  expect(a.props()).toEqual({ title: "remote", color: "blue" });
  expect(a.binding.canUndo()).toBe(true);
  a.binding.undo();
  sync();
  expect(a.props()).toEqual({ title: "remote", color: "red" });
  expect(a.notify).toHaveBeenCalledTimes(1);
});

it("undoes and redoes independent fields concurrently", () => {
  const { a, b, sync } = pair();

  a.edit({ title: "new" });
  b.edit({ color: "blue" });
  sync();
  a.binding.undo();
  b.binding.undo();
  sync();
  expect(a.props()).toEqual({ title: "start", color: "red" });
  a.binding.redo();
  b.binding.redo();
  sync();
  expect(a.props()).toEqual({ title: "new", color: "blue" });
  expect(a.notify).not.toHaveBeenCalled();
  expect(b.notify).not.toHaveBeenCalled();
});

it("skips redo after a remote overwrite", () => {
  const { a, b, sync } = pair();

  a.edit({ title: "new" });
  a.binding.undo();
  sync();
  b.edit({ title: "remote" });
  sync();
  a.binding.redo();
  sync();
  expect(b.props().title).toBe("remote");
  expect(a.notify).toHaveBeenCalledTimes(1);
  expect(a.binding.canRedo()).toBe(false);
});

it("keeps local undo and redo usable for new edits after a conflict", () => {
  const { a, b, sync } = pair();

  a.edit({ title: "a" });
  b.edit({ title: "b" });
  sync();

  const before = a.props();

  a.binding.undo();
  a.edit({ title: "new" });
  a.binding.undo();
  sync();
  expect(b.props()).toEqual(before);
  a.binding.redo();
  sync();
  expect(b.props().title).toBe("new");
  expect(a.notify).toHaveBeenCalledTimes(1);
  expect(b.notify).not.toHaveBeenCalled();
});
