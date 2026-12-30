import { describe, expect, it, vi } from "vitest";

import { createHistoryStore, type HistoryHost } from "./historyStore";

import type { PageConfig } from "../../../validation";

const initial = { version: "1", blocks: [], modals: {} } as PageConfig;

function createHost(overrides: Partial<HistoryHost> = {}) {
  const host: HistoryHost = {
    pageConfig: initial,
    validateConfig: (data) =>
      ({ success: true, data }) as ReturnType<HistoryHost["validateConfig"]>,
    onChange: (config) => {
      host.pageConfig = config;
    },
    ...overrides,
  };

  return host;
}

describe("history store", () => {
  it("records commits and restores them with undo and redo", () => {
    const host = createHost();
    const store = createHistoryStore(
      () => host,
      () => undefined,
    );

    expect(store.getSnapshot()).toEqual({ canUndo: false, canRedo: false, revision: 0 });

    expect(store.commit({ ...initial, version: "2" })).toBe(true);
    expect(host.pageConfig.version).toBe("2");
    expect(store.getSnapshot().canUndo).toBe(true);

    store.undo();
    expect(host.pageConfig.version).toBe("1");
    expect(store.getSnapshot()).toEqual({ canUndo: false, canRedo: true, revision: 1 });

    store.redo();
    expect(host.pageConfig.version).toBe("2");
    expect(store.getSnapshot()).toEqual({ canUndo: true, canRedo: false, revision: 2 });
  });

  it("groups live edits from the same operation", () => {
    const host = createHost();
    const store = createHistoryStore(
      () => host,
      () => undefined,
    );

    store.commit({ ...initial, version: "2" }, "typing");
    store.commit({ ...initial, version: "3" }, "typing");
    store.undo();

    expect(host.pageConfig.version).toBe("1");
  });

  it("labels newly inserted slots using the local catalog without mutating history", () => {
    const tabs = { id: "t", type: "tabs", layout: {}, props: {}, children: [] };
    const box = { id: "b", type: "box", layout: {}, props: {} };
    const host = createHost({
      pageConfig: { ...initial, blocks: [tabs] },
      slotTitles: new Map([["tabs", "Panel"]]),
    });
    const store = createHistoryStore(() => host, vi.fn());
    const updated = { ...tabs, children: [box] };

    store.commit({ ...initial, blocks: [updated] });
    expect(host.pageConfig.blocks[0]).toMatchObject({ children: [{ layerTitle: "Panel 1" }] });
    expect(box).not.toHaveProperty("layerTitle");
    store.undo();
    expect(host.pageConfig.blocks).toEqual([tabs]);
  });
  it("leaves existing slot data untouched when a sibling is inserted", () => {
    const tabs = {
      id: "t",
      type: "tabs",
      layout: {},
      props: {},
      children: [{ id: "b", type: "box", layout: {}, props: {} }],
    };
    const host = createHost({
      pageConfig: { ...initial, blocks: [tabs] },
      slotTitles: new Map([["tabs", "Panel"]]),
    });
    const store = createHistoryStore(() => host, vi.fn());

    store.commit({ ...initial, blocks: [{ id: "s", type: "text", layout: {}, props: {} }, tabs] });
    expect(host.pageConfig.blocks[1]).toBe(tabs);
  });

  it("keeps undo available if the current validator rejects a snapshot", () => {
    const host = createHost();
    const store = createHistoryStore(() => host, vi.fn());

    store.commit({ ...initial, version: "2" });

    const validate = host.validateConfig;

    host.validateConfig = () =>
      ({
        success: false,
        error: { issues: [{ path: ["version"], message: "version changed" }] },
      }) as ReturnType<typeof validate>;
    store.undo();
    expect(host.pageConfig.version).toBe("2");
    expect(store.getSnapshot().canUndo).toBe(true);
    host.validateConfig = validate;
    store.undo();
    expect(host.pageConfig.version).toBe("1");
  });
  it("rejects an invalid config without touching the stack", () => {
    const setNotice = vi.fn();
    const host = createHost({
      validateConfig: () =>
        ({
          success: false,
          error: { issues: [{ path: ["version"], message: "bad" }] },
        }) as ReturnType<HistoryHost["validateConfig"]>,
    });
    const store = createHistoryStore(() => host, setNotice);

    expect(store.commit({ ...initial, version: "2" })).toBe(false);
    expect(host.pageConfig.version).toBe("1");
    expect(store.getSnapshot().canUndo).toBe(false);
    expect(setNotice).toHaveBeenCalledWith("version: bad");
  });
});
