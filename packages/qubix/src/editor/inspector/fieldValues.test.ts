import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { z } from "zod";

import { fieldValues } from "./fieldValues";
import { useListSearch } from "./useListSearch";

import type { EmbeddedEnvironment } from "../provider/context";

it("edits only the mobile value and restores required defaults", () => {
  const write = vi.fn();
  const fields = fieldValues(z.object({}), { title: ["desktop", "mobile"] }, "mobile", write);

  expect(fields.getProp("title", undefined, { responsive: true })).toBe("mobile");
  fields.setProp("title", undefined, {
    responsive: true,
    isOptional: false,
    defaultValue: "reset",
  });
  expect(write).toHaveBeenCalledWith("title", ["desktop", "reset"]);
});

it("cancels stale list queries on replacement and unmount", async () => {
  const signals: AbortSignal[] = [];
  const adapter = {
    key: "picker",
    search: ({ signal }: { signal: AbortSignal }) => {
      signals.push(signal);

      return Promise.resolve([signals.length]);
    },
  };
  const environment = { listSearchAdapters: [adapter] } as unknown as EmbeddedEnvironment;
  const { result, unmount } = renderHook(() =>
    useListSearch(
      { type: "list", label: "Items", searchPicker: { adapterKey: "picker" } },
      environment,
      [],
    ),
  );

  await act(async () => {
    await Promise.all([result.current.search("a"), result.current.search("ab")]);
  });
  expect(signals[0].aborted).toBe(true);
  expect(result.current.results).toEqual([2]);
  unmount();
  expect(signals[1].aborted).toBe(true);
});

it("clears stale results on loading, failure and adapter replacement", async () => {
  const search = vi
    .fn()
    .mockResolvedValueOnce(["old"])
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(["new"]);

  const env = () =>
    ({ listSearchAdapters: [{ key: "picker", search }] }) as unknown as EmbeddedEnvironment;
  const { result, rerender } = renderHook(
    (environment) =>
      useListSearch(
        { type: "list", label: "Items", searchPicker: { adapterKey: "picker" } },
        environment,
        [],
      ),
    { initialProps: env() },
  );

  await act(() => result.current.search("a"));
  expect(result.current.results).toEqual(["old"]);
  act(() => {
    void result.current.search("b");
  });
  expect(result.current.results).toBeUndefined();
  await act(async () => {});
  expect(result.current.status).toBe("offline");
  expect(result.current.results).toBeUndefined();
  await act(() => result.current.search("c"));
  rerender(env());
  expect(search.mock.calls[2][0].signal.aborted).toBe(true);
  expect(result.current.results).toBeUndefined();
  expect(result.current.status).toBe("");
});
