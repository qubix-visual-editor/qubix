import { afterEach, expect, it, vi } from "vitest";
import * as Y from "yjs";
import { nodes } from "../../realtime-client/src/document/codec";
import { createSelection, HIGHLIGHT_MS } from "./selection";

afterEach(() => vi.useRealTimers());

it("publishes only presence, prunes removed blocks and cancels stale timers", () => {
  vi.useFakeTimers();

  const document = new Y.Doc();
  const setAwarenessField = vi.fn();
  const selection = createSelection({ document, setAwarenessField });
  const blocks = nodes(document);

  const selected = () => setAwarenessField.mock.lastCall?.[1].selectedIds;

  try {
    blocks.set("a", new Y.Map());
    blocks.set("b", new Y.Map());

    const snapshot = Y.encodeStateAsUpdate(document);

    selection.highlight(["a", "missing"]);
    expect(selected()).toEqual(["a"]);
    vi.advanceTimersByTime(HIGHLIGHT_MS);
    expect(selected()).toEqual([]);

    selection.highlight(["a"]);
    selection.select(["b", "a", "b"]);
    vi.advanceTimersByTime(HIGHLIGHT_MS);
    expect(() => selection.select(["missing"])).toThrow("Missing block");
    expect(selected()).toEqual(["b", "a"]);
    expect(Y.encodeStateAsUpdate(document)).toEqual(snapshot);

    blocks.delete("b");
    expect(selected()).toEqual(["a"]);
    selection.select([]);
    expect(selected()).toEqual([]);
  } finally {
    selection.dispose();
    document.destroy();
  }
});
