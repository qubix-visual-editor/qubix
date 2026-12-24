import { useEffect, useMemo } from "react";

import { type ListSearchPickerMetadata } from "@/schema/editorFields";
import { getListSearchAdapter, type ListSearchAdapter } from "@/shared/searchAdapters";

type UseListSearchPickerConfigResult = {
  searchPickerConfig: ListSearchPickerMetadata | undefined;
  searchAdapter: ListSearchAdapter | undefined;
  isSearchPickerEnabled: boolean;
};

export function useListSearchPickerConfig(
  searchPicker: ListSearchPickerMetadata | undefined,
  contextLabel: "List" | "Object",
): UseListSearchPickerConfigResult {
  const searchAdapter = useMemo(
    () => (searchPicker ? getListSearchAdapter(searchPicker.adapterKey) : undefined),
    [searchPicker],
  );
  const isSearchPickerEnabled = searchPicker !== undefined && searchAdapter !== undefined;

  useEffect(() => {
    if (import.meta.env.DEV && searchPicker !== undefined && searchAdapter === undefined) {
      console.warn(
        `[qubix-editor] ${contextLabel} search adapter "${searchPicker.adapterKey}" not found`,
      );
    }
  }, [contextLabel, searchAdapter, searchPicker]);

  return {
    searchPickerConfig: searchPicker,
    searchAdapter,
    isSearchPickerEnabled,
  };
}
