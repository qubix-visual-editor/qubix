export type ListItemId = string | number;

export const LIST_SEARCH_REFRESH_CONTEXT = "refresh" as const;

export type ListSearchContextOption = {
  id: string;
  label: string;
};

export type ListSearchParams<TItem = unknown> = {
  query: string;
  signal: AbortSignal;
  context?: string;
  items?: TItem[];
};

export interface ListSearchAdapter<TItem = unknown, TResult = unknown> {
  key: string;
  hint?: string;
  refreshable?: boolean;
  contexts?: ListSearchContextOption[];
  search(params: ListSearchParams<TItem>): Promise<TResult[]>;
  mapResultToListItem(result: TResult): TItem;
  getResultTitle(result: TResult): string;
  getResultSubtitle?(result: TResult): string | undefined;
  getResultImage?(result: TResult): string | undefined;
  getListItemId(item: TItem): ListItemId | undefined;
}

/** Type-erased registry entry for heterogeneous adapter storage. */
export type ListSearchAdapterRegistryEntry = ListSearchAdapter<unknown, unknown>;
