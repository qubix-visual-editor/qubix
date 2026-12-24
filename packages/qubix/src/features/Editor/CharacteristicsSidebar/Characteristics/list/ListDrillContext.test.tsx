import { act, renderHook } from "@testing-library/react";
import { type ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { type AnyListField } from "../types";

import { ListDrillProvider, useListDrill } from "./ListDrillContext";

const featuresField = {
  type: "list",
  key: "features",
  label: "Features",
  itemFields: [],
} as AnyListField;

const nestedField = {
  type: "list",
  key: "items",
  label: "Items",
  itemFields: [],
} as AnyListField;

function createWrapper() {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <ListDrillProvider>{children}</ListDrillProvider>;
  };
}

describe("ListDrillContext", () => {
  it("pushes, pops, and resets the drill stack", () => {
    const { result } = renderHook(() => useListDrill(), { wrapper: createWrapper() });

    expect(result.current.depth).toBe(0);
    expect(result.current.top).toBeNull();

    act(() => {
      result.current.push({ field: featuresField, index: 1 });
    });

    expect(result.current.depth).toBe(1);
    expect(result.current.top).toEqual({
      field: featuresField,
      index: 1,
    });

    act(() => {
      result.current.push({ field: nestedField, index: 0 });
    });

    expect(result.current.depth).toBe(2);
    expect(result.current.top?.field).toBe(nestedField);

    act(() => {
      result.current.pop();
    });

    expect(result.current.depth).toBe(1);
    expect(result.current.top?.field).toBe(featuresField);

    act(() => {
      result.current.reset();
    });

    expect(result.current.depth).toBe(0);
    expect(result.current.top).toBeNull();
  });

  it("pops to a breadcrumb frame", () => {
    const { result } = renderHook(() => useListDrill(), { wrapper: createWrapper() });

    act(() => {
      result.current.push({ field: featuresField, index: 0 });
      result.current.push({ field: nestedField, index: 1 });
      result.current.push({ field: nestedField, index: 2 });
    });

    act(() => {
      result.current.popTo(0);
    });

    expect(result.current.stack).toHaveLength(1);
    expect(result.current.top?.field).toBe(featuresField);
  });

  it("pops when the drilled item is deleted", () => {
    const { result } = renderHook(() => useListDrill(), { wrapper: createWrapper() });

    act(() => {
      result.current.push({ field: featuresField, index: 1 });
      result.current.push({ field: nestedField, index: 0 });
    });

    act(() => {
      result.current.handleItemDeleted(featuresField, 1, 0);
    });

    expect(result.current.depth).toBe(0);
    expect(result.current.top).toBeNull();
  });

  it("decrements drill index when an earlier sibling is deleted", () => {
    const { result } = renderHook(() => useListDrill(), { wrapper: createWrapper() });

    act(() => {
      result.current.push({ field: featuresField, index: 2 });
    });

    act(() => {
      result.current.handleItemDeleted(featuresField, 0, 0);
    });

    expect(result.current.top?.index).toBe(1);
  });

  it("matches frames by field key rather than reference", () => {
    const { result } = renderHook(() => useListDrill(), { wrapper: createWrapper() });
    const sameKeyField = { ...featuresField } as AnyListField;

    act(() => {
      result.current.push({ field: featuresField, index: 2 });
    });

    act(() => {
      result.current.handleItemDeleted(sameKeyField, 0, 0);
    });

    expect(result.current.top?.index).toBe(1);
  });

  it("updates drill index when the drilled item is moved", () => {
    const { result } = renderHook(() => useListDrill(), { wrapper: createWrapper() });

    act(() => {
      result.current.push({ field: featuresField, index: 0 });
    });

    act(() => {
      result.current.handleItemMoved(featuresField, 0, 2, 0);
    });

    expect(result.current.top?.index).toBe(2);
  });

  it("resets when provider remounts for a new block", () => {
    let providerKey = "block-1";
    const { result, rerender } = renderHook(() => useListDrill(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ListDrillProvider key={providerKey}>{children}</ListDrillProvider>
      ),
    });

    act(() => {
      result.current.push({ field: featuresField, index: 0 });
    });

    expect(result.current.depth).toBe(1);

    providerKey = "block-2";
    rerender();

    expect(result.current.depth).toBe(0);
  });

  it("throws when used outside a provider", () => {
    expect(() => renderHook(() => useListDrill())).toThrow(
      "useListDrill must be used within a ListDrillProvider",
    );
  });
});
