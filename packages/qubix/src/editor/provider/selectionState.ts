import { locate } from "../../document/canvas";
import { activeSelectedId, toggleSelectedIds } from "../../document/selection";

import type { PageConfig } from "../../validation";

export type SelectionState = {
  active?: string;
  ids: string[];
};

export const emptySelection: SelectionState = { ids: [] };

export function selectionFromId(id?: string): SelectionState {
  return id ? { active: id, ids: [id] } : emptySelection;
}

export function selectionFromIds(ids: string[], active?: string): SelectionState {
  const unique = [...new Set(ids)];

  return { ids: unique, active: activeSelectedId(unique, active) };
}

export function toggleSelection(current: SelectionState, id: string): SelectionState {
  const ids = toggleSelectedIds(current.ids, id);

  return selectionFromIds(ids, ids.includes(id) ? id : current.active);
}

export function selectionOutsideModals(
  pageConfig: PageConfig,
  current: SelectionState,
): SelectionState {
  const ids = current.ids.filter((id) => !locate(pageConfig, id)?.modalId);

  return selectionFromIds(ids, current.active);
}
