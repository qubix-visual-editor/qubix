import { t } from "@qubix-editor/locale";
import { useEffect, useRef, useState } from "react";

import { getListSearchAdapter } from "../../shared/searchAdapters";

import type { ListEditorFieldMetadata } from "../../schema/editorFields";
import type { EmbeddedEnvironment } from "../provider/context";

export function useListSearch(
  field: ListEditorFieldMetadata,
  environment: EmbeddedEnvironment,
  items: unknown[],
) {
  const adapterKey = field.searchPicker?.adapterKey;
  const adapter =
    adapterKey &&
    (environment.listSearchAdapters?.find((entry) => entry.key === adapterKey) ??
      getListSearchAdapter(adapterKey));
  const [state, setState] = useState<{
    source: typeof adapter;
    results?: unknown[];
    status: string;
  }>();
  const request = useRef<AbortController | undefined>(undefined);

  function clear() {
    request.current?.abort();
    setState(undefined);
  }

  async function search(input: string) {
    const query = input.trim();

    if (!adapter || !query) return clear();

    request.current?.abort();

    const controller = new AbortController();

    request.current = controller;
    setState({ source: adapter, status: t("embedded.loading") });

    try {
      const results = await adapter.search({ query, signal: controller.signal, items });

      if (controller.signal.aborted) return;

      setState({ source: adapter, results, status: results.length ? "" : t("embedded.none") });
    } catch (error) {
      if (controller.signal.aborted) return;

      setState({
        source: adapter,
        status: error instanceof Error ? error.message : t("embedded.failed"),
      });
    }
  }

  const current = state?.source === adapter ? state : undefined;

  useEffect(() => () => request.current?.abort(), [adapter]);

  return { adapter, results: current?.results, status: current?.status ?? "", search, clear };
}
