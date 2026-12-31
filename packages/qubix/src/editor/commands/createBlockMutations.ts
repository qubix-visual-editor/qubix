import { t } from "@qubix-editor/locale";

import { locate } from "../../document/canvas";
import {
  actionBlockIds,
  patchTargetIds,
  selectionAfterRemove,
} from "../core/commands/blockMutations";
import { movableSelectedIds } from "../core/selection/selection";
import { liveEditGroup } from "../react/liveEditGroup";

import { editingModalId, type SelectedBlock } from "./getSelectedBlock";

import type { CatalogTemplate } from "../../runtime/publicCatalogTypes";
import type { QubixNode } from "../../validation";
import type { Session } from "../api/useSession";
import type { SelectionPatch } from "../core/commands/blockMutations";
import type { Target } from "../core/commands/drop";

export function createBlockMutations(session: Session, selectedBlock: SelectedBlock) {
  const {
    environment,
    selected,
    selectedIds,
    select,
    selectBlock,
    selectIds,
    requestCanvasReveal,
    api: { core },
  } = session;
  const { pageConfig } = environment;
  const { block } = selectedBlock;
  const modalId = editingModalId(selectedBlock);

  function selectAndReveal(ids: string[], active = ids.at(-1)) {
    selectIds(ids, active);
    requestCanvasReveal();
  }

  const insert = (type: string) => {
    const node = core.insert(type, undefined, { modalId, after: selected });

    if (!("error" in node)) {
      selectBlock(node.id);
    }
  };

  const rename = (id: string, value: string) => {
    core.rename(id, value);
  };

  const duplicate = (id: string) => {
    const copies = core.duplicateMany(actionBlockIds(pageConfig, selectedIds, id));

    if (Array.isArray(copies)) {
      selectAndReveal(copies);
    }
  };

  const group = () => {
    const id = core.group(selectedIds);

    if (typeof id === "string") {
      selectBlock(id);
    }
  };

  const ungroup = () => {
    if (!selected) {
      return;
    }

    const ids = core.ungroup(selected);

    if (Array.isArray(ids)) {
      selectAndReveal(ids);
    }
  };

  const remove = (id: string) => {
    const ids = actionBlockIds(pageConfig, selectedIds, id);
    const source = locate(pageConfig, id);

    if (!source || !ids.length) {
      return;
    }

    if (core.removeMany(ids) !== true) {
      return;
    }

    const selection = selectionAfterRemove(
      core.getConfig(),
      selectedIds,
      selected,
      source.parent?.id,
    );

    if (selection.ids.length) {
      selectAndReveal(selection.ids, selection.active);

      return;
    }

    select(undefined);
  };

  const patch = (changes: SelectionPatch) => {
    const ids = patchTargetIds(pageConfig, selectedIds, selected);

    if (!ids.length) {
      return false;
    }

    return core.patchMany(ids, changes, liveEditGroup()) === true;
  };

  const move = (direction: 1 | -1) => {
    const ids = movableSelectedIds(
      pageConfig,
      selectedIds.length ? selectedIds : block ? [block.id] : [],
    );

    if (!ids.length) {
      return;
    }

    core.moveMany(ids, direction);
  };

  const insertCatalogTemplate = (value: CatalogTemplate<QubixNode>, target?: Target) => {
    if (value.kind === "page" && !window.confirm(t("embedded.replace"))) {
      return;
    }

    if (core.insertTemplate(value, target ?? { modalId, after: selected }) === true) {
      select(undefined);

      if (session.phone) session.collapse(true);
    }
  };

  const toggleVisibility = () => {
    if (!block) {
      return;
    }

    core.toggleVisibility(
      block.id,
      environment.mode,
      patchTargetIds(pageConfig, selectedIds, selected),
    );
  };

  return {
    insert,
    rename,
    duplicate,
    group,
    ungroup,
    remove,
    patch,
    move,
    insertTemplate: insertCatalogTemplate,
    toggleVisibility,
  };
}
