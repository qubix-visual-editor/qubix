import { type ListSearchAdapter, type ListSearchAdapterRegistryEntry } from "./types";

const listSearchAdapters = new Map<string, ListSearchAdapterRegistryEntry>();

export function registerListSearchAdapter<TItem, TResult>(
  adapter: ListSearchAdapter<TItem, TResult>,
): void {
  listSearchAdapters.set(adapter.key, adapter);
}

export function getListSearchAdapter(key: string): ListSearchAdapterRegistryEntry | undefined {
  return listSearchAdapters.get(key);
}
