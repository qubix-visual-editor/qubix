import { useState } from "react";

import { type ListSearchPickerMetadata } from "@/schema/editorFields";
import { type ListSearchAdapter } from "@/shared/searchAdapters";

import { findExistingItemIndex } from "./listSearchUtils";

type UseListSearchActionsParams = {
  searchPickerConfig: ListSearchPickerMetadata | undefined;
  adapter?: ListSearchAdapter;
  existingItems?: unknown[];
  handleAppendItem: (item: unknown) => void;
  handleReplaceItem: (index: number, item: unknown) => void;
};

export function useListSearchActions({
  searchPickerConfig,
  adapter,
  existingItems = [],
  handleAppendItem,
  handleReplaceItem,
}: UseListSearchActionsParams) {
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);

  const openSearchForReplace = (index: number) => {
    setReplaceIndex(index);
  };

  const closeSearch = () => {
    setReplaceIndex(null);
  };

  const handleSelectItem = (item: unknown) => {
    if (replaceIndex !== null) {
      handleReplaceItem(replaceIndex, item);

      if (searchPickerConfig?.closeOnReplace ?? true) {
        closeSearch();
      }

      return;
    }

    const existingIndex =
      adapter !== undefined ? findExistingItemIndex(adapter, existingItems, item) : null;

    if (existingIndex !== null) {
      handleReplaceItem(existingIndex, item);
      return;
    }

    handleAppendItem(item);

    if (!(searchPickerConfig?.keepOpenOnAdd ?? true)) {
      closeSearch();
    }
  };

  return {
    replaceIndex,
    openSearchForReplace,
    closeSearch,
    handleSelectItem,
  };
}
