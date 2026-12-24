import { type ListSearchAdapter } from "@/shared/searchAdapters";

export function normalizeListItemId(value: string | number | undefined): string | undefined {
  if (value === undefined) return undefined;
  return String(value);
}

export function applyRefreshedListItems(
  adapter: ListSearchAdapter,
  currentItems: unknown[],
  refreshedItems: unknown[],
): unknown[] {
  const nextItems = [...currentItems];

  for (const item of refreshedItems) {
    const index = findExistingItemIndex(adapter, nextItems, item);
    if (index !== null) {
      nextItems[index] = item;
    }
  }

  return nextItems;
}

export function findExistingItemIndex(
  adapter: ListSearchAdapter,
  items: unknown[],
  item: unknown,
  skipIndex: number | null = null,
): number | null {
  const itemId = normalizeListItemId(adapter.getListItemId(item));
  if (itemId === undefined) return null;

  for (let index = 0; index < items.length; index += 1) {
    if (skipIndex !== null && index === skipIndex) {
      continue;
    }

    const existingId = normalizeListItemId(adapter.getListItemId(items[index]));
    if (existingId === itemId) {
      return index;
    }
  }

  return null;
}
