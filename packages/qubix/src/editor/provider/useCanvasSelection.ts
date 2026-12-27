import { useCallback, useState } from "react";

import {
  emptySelection,
  selectionFromId,
  selectionFromIds,
  selectionOutsideModals,
  toggleSelection,
  type SelectionState,
} from "./selectionState";

import type { PageConfig } from "../../validation";

export function useCanvasSelection() {
  const [selection, setSelection] = useState<SelectionState>(emptySelection);

  const select = useCallback((id?: string) => {
    setSelection(selectionFromId(id));
  }, []);

  const selectIds = useCallback((ids: string[], active?: string) => {
    setSelection(selectionFromIds(ids, active));
  }, []);

  const toggleSelect = useCallback((id: string) => {
    setSelection((current) => toggleSelection(current, id));
  }, []);

  const clearModalSelection = useCallback((page: PageConfig) => {
    setSelection((current) => selectionOutsideModals(page, current));
  }, []);

  return {
    clearModalSelection,
    selected: selection.active,
    selectedIds: selection.ids,
    select,
    selectIds,
    toggleSelect,
  };
}
