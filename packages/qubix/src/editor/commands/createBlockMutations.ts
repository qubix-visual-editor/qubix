import { t } from "@qubix-editor/locale";

import { changeCanvas, locate } from "../../document/canvas";
import { insertTemplate } from "../../document/tree/insertTemplate";
import { toggleHidden } from "../../document/visibility";
import {
  actionBlockIds,
  duplicateBlocks,
  insertNewBlock,
  moveSelectedBlocks,
  patchBlocks,
  patchTargetIds,
  removeBlocks,
  renameBlock,
  selectionAfterRemove,
} from "../core/commands/blockMutations";
import { groupBlocks, ungroupBlock } from "../core/commands/groupBlocks";
import { movableSelectedIds } from "../core/selection/selection";

import { editingModalId, type SelectedBlock } from "./getSelectedBlock";

import type { CatalogTemplate } from "../../runtime/publicCatalogTypes";
import type { QubixNode } from "../../validation";
import type { Session } from "../api/useSession";
import type { SelectionPatch } from "../core/commands/blockMutations";

export function createBlockMutations(session: Session, selectedBlock: SelectedBlock) {
  const { environment, selected, selectedIds, select, selectBlock, selectIds, commit } = session;
  const { pageConfig } = environment;
  const { block } = selectedBlock;
  const modalId = editingModalId(selectedBlock);

  const insert = (type: string) => {
    const node = environment.createBlock(type);

    if (commit(insertNewBlock(pageConfig, modalId, node, selected))) {
      selectBlock(node.id);
    }
  };

  const rename = (id: string, value: string) => {
    commit(renameBlock(pageConfig, environment, id, value));
  };

  const duplicate = (id: string) => {
    const { config, copies } = duplicateBlocks(
      pageConfig,
      actionBlockIds(pageConfig, selectedIds, id),
    );

    if (copies.length && commit(config)) {
      selectIds(copies, copies.at(-1));
    }
  };

  const group = () => {
    if (!environment.resolvedCatalog.some((item) => item.type === "box")) return;

    const result = groupBlocks(pageConfig, selectedIds, (children) =>
      environment.createBlock("box", {}, {}, children),
    );

    if (result && commit(result.config)) {
      selectBlock(result.id);
    }
  };

  const ungroup = () => {
    const result = ungroupBlock(pageConfig, selected);

    if (result && commit(result.config)) {
      selectIds(result.ids, result.ids.at(-1));
    }
  };

  const remove = (id: string) => {
    const ids = actionBlockIds(pageConfig, selectedIds, id);
    const source = locate(pageConfig, id);

    if (!source || !ids.length) {
      return;
    }

    const next = removeBlocks(pageConfig, ids);

    if (!commit(next)) {
      return;
    }

    const selection = selectionAfterRemove(next, selectedIds, selected, source.parent?.id);

    if (selection.ids.length) {
      selectIds(selection.ids, selection.active);
      return;
    }

    select(undefined);
  };

  const patch = (changes: SelectionPatch) => {
    const ids = patchTargetIds(pageConfig, selectedIds, selected);

    if (!ids.length) {
      return false;
    }

    return commit(patchBlocks(pageConfig, ids, changes), true);
  };

  const move = (direction: 1 | -1) => {
    const ids = movableSelectedIds(
      pageConfig,
      selectedIds.length ? selectedIds : block ? [block.id] : [],
    );

    if (!ids.length) {
      return;
    }

    commit(moveSelectedBlocks(pageConfig, ids, direction));
  };

  const insertCatalogTemplate = (value: CatalogTemplate<QubixNode>) => {
    if (value.kind === "page" && !window.confirm(t("embedded.replace"))) {
      return;
    }

    const targetModalId = value.kind === "page" ? undefined : modalId;
    const next = changeCanvas(pageConfig, targetModalId, (canvas) =>
      insertTemplate(canvas, {
        kind: value.kind,
        blocks: value.blocks,
        selectedBlockId: selected,
      }),
    );

    if (commit(next)) {
      select(undefined);
    }
  };

  const toggleVisibility = () => {
    if (!block) {
      return;
    }

    patch({
      layout: {
        hidden: toggleHidden(block, environment.mode ?? "desktop"),
      },
    });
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
