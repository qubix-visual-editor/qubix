import { invoke } from "@withease/factories";
import { allSettled, createEvent, createStore, fork } from "effector";
import { describe, expect, it, vi } from "vitest";

import { createHistory } from "./history";

describe("createHistory", () => {
  it("coalesces rapid tracked updates into a single snapshot", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));

    const reset = createEvent<number>();
    const tracked = createEvent<number>();
    const sourceUpdated = createEvent<number>();
    const $source = createStore(0)
      .on(reset, (_, value) => value)
      .on(sourceUpdated, (_, value) => value);
    const { $history, $historyIndex, undo } = invoke(() =>
      createHistory({
        source: $source,
        reset,
        getInitialSnapshot: (payload) => payload,
        track: tracked,
        coalesceWindowMs: 200,
      }),
    );
    const scope = fork();

    await allSettled(reset, { scope, params: 0 });

    await allSettled(tracked, { scope, params: 1 });
    await allSettled(sourceUpdated, { scope, params: 1 });

    vi.setSystemTime(new Date("2026-01-01T00:00:00.100Z"));
    await allSettled(tracked, { scope, params: 2 });
    await allSettled(sourceUpdated, { scope, params: 2 });

    expect(scope.getState($history)).toEqual([0, 2]);
    expect(scope.getState($historyIndex)).toBe(1);

    await allSettled(undo, { scope });
    expect(scope.getState($historyIndex)).toBe(0);

    vi.useRealTimers();
  });
});
