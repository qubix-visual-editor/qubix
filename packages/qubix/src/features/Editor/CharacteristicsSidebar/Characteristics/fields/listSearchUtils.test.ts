import { describe, expect, it } from "vitest";

import { type ListSearchAdapter } from "@/shared/searchAdapters";

import { applyRefreshedListItems } from "./listSearchUtils";

type TestItem = { id: string; value: string };

const testAdapter: ListSearchAdapter<TestItem, TestItem> = {
  key: "test",
  search: async () => [],
  mapResultToListItem: (result) => result,
  getResultTitle: (result) => result.id,
  getListItemId: (item) => item.id,
};

describe("applyRefreshedListItems", () => {
  it("replaces matching items by id", () => {
    const currentItems: TestItem[] = [
      { id: "a", value: "old-a" },
      { id: "b", value: "old-b" },
    ];
    const refreshedItems: TestItem[] = [
      { id: "b", value: "new-b" },
      { id: "c", value: "new-c" },
    ];

    expect(applyRefreshedListItems(testAdapter, currentItems, refreshedItems)).toEqual([
      { id: "a", value: "old-a" },
      { id: "b", value: "new-b" },
    ]);
  });

  it("returns a copy when nothing matches", () => {
    const currentItems: TestItem[] = [{ id: "a", value: "1" }];
    const refreshedItems: TestItem[] = [{ id: "z", value: "9" }];

    const nextItems = applyRefreshedListItems(testAdapter, currentItems, refreshedItems);

    expect(nextItems).toEqual(currentItems);
    expect(nextItems).not.toBe(currentItems);
  });
});
