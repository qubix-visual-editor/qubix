import { useCallback, useState } from "react";

import { locate } from "../../document/canvas";
import { activeSelectedId, toggleSelectedIds } from "../../document/selection";

import type { PageConfig } from "../../validation";

export function useCanvasSelection(pageConfig: PageConfig) {
  const [requestedModalId, setRequestedModalId] = useState<string | null>(null);
  const [selection, setSelection] = useState<{ active?: string; ids: string[] }>({ ids: [] });
  const selected = selection.active;
  const selectedIds = selection.ids;
  const openedModalId =
    requestedModalId && pageConfig.modals?.[requestedModalId] ? requestedModalId : null;
  const openModal = useCallback((modalId: string) => setRequestedModalId(modalId), []);
  const select = useCallback((id?: string) => {
    setSelection(id ? { active: id, ids: [id] } : { ids: [] });
  }, []);
  const selectIds = useCallback((ids: string[], active?: string) => {
    const unique = [...new Set(ids)];
    setSelection({ ids: unique, active: activeSelectedId(unique, active) });
  }, []);
  const toggleSelect = useCallback((id: string) => {
    setSelection((current) => {
      const ids = toggleSelectedIds(current.ids, id);
      return { ids, active: activeSelectedId(ids, ids.includes(id) ? id : current.active) };
    });
  }, []);
  const closeModal = useCallback(() => {
    setRequestedModalId(null);
    setSelection((current) => {
      const ids = current.ids.filter((id) => !locate(pageConfig, id)?.modalId);
      return {
        ids,
        active: activeSelectedId(ids, current.active),
      };
    });
  }, [pageConfig]);
  return {
    openedModalId,
    openModal,
    closeModal,
    selected,
    selectedIds,
    select,
    selectIds,
    toggleSelect,
  };
}
