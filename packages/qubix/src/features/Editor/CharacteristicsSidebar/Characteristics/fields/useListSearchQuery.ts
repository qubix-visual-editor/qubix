import { t } from "@qubix-editor/locale";
import { useCallback, useEffect, useState } from "react";

import { type ListSearchAdapter, type ListSearchParams } from "@/shared/searchAdapters";

type UseListSearchQueryParams = {
  adapter: ListSearchAdapter;
  query: string;
  context?: string;
  enabled: boolean;
};

export function useListSearchQuery({ adapter, query, context, enabled }: UseListSearchQueryParams) {
  const [results, setResults] = useState<unknown[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = useCallback(
    async (params: Omit<ListSearchParams, "signal">): Promise<unknown[]> => {
      const controller = new AbortController();

      setIsLoading(true);
      setError(null);

      try {
        return await adapter.search({ ...params, signal: controller.signal });
      } catch (reason) {
        if (controller.signal.aborted) {
          return [];
        }

        setError(reason instanceof Error ? reason.message : t("lists.searchFailed"));
        return [];
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [adapter],
  );

  useEffect(() => {
    if (!enabled || !query.trim()) {
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      const trimmedQuery = query.trim();
      if (!trimmedQuery) return;

      setIsLoading(true);
      setError(null);

      adapter
        .search({
          query: trimmedQuery,
          signal: controller.signal,
          context,
          items: [],
        })
        .then((nextResults) => {
          setResults(nextResults);
        })
        .catch((reason) => {
          if (controller.signal.aborted) return;
          setError(reason instanceof Error ? reason.message : t("lists.searchFailed"));
          setResults([]);
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setIsLoading(false);
          }
        });
    }, 300);

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [adapter, context, enabled, query]);

  const resetResults = () => {
    setResults([]);
    setError(null);
    setIsLoading(false);
  };

  return {
    results,
    isLoading,
    error,
    resetResults,
    runSearch,
  };
}
