import { useCallback, useState } from "react";

import {
  emptySelection,
  selectionFromId,
  selectionFromIds,
  selectionOutsideModals,
  toggleSelection,
  type SelectionState,
} from "./selectionState";
import { useOpenedModal } from "./useOpenedModal";

import type { PageConfig } from "../../validation";

export function useCanvasSelection(pageConfig: PageConfig) {
  const { openedModalId, openModal, closeModal: closeOpenedModal } = useOpenedModal(pageConfig);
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

  const closeModal = useCallback(() => {
    closeOpenedModal();
    setSelection((current) => selectionOutsideModals(pageConfig, current));
  }, [closeOpenedModal, pageConfig]);

  return {
    openedModalId,
    openModal,
    closeModal,
    selected: selection.active,
    selectedIds: selection.ids,
    select,
    selectIds,
    toggleSelect,
  };
}
