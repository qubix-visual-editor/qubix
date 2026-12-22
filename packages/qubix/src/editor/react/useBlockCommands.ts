import { t } from "@qubix-editor/locale";

import { changeCanvas, locate } from "../../document/canvas";
import { insertTemplate } from "../../document/tree/insertTemplate";
import { toggleHidden } from "../../document/visibility";
import {
  actionBlockIds,
  duplicateBlocks,
  insertNewBlock,
  moveSelectedBlocks,
  pasteBlock,
  patchBlocks,
  patchTargetIds,
  removeBlocks,
  renameBlock,
  selectionAfterRemove,
} from "../core/commands/blockMutations";
import { firstChildId, movableSelectedIds, neighborBlockId } from "../core/selection/selection";
import { sanitizeRichTextPage } from "../core/commands/sanitizeRichTextBlock";
import { copyBlockToClipboard, parseClipboardPayload } from "../hotkeys/clipboard";

import type { useSelectedBlock } from "./useSelectedBlock";
import type { CatalogTemplate } from "../../runtime/publicCatalogTypes";
import type { QubixNode } from "../../validation";
import type { Session } from "../api/useSession";
import type { FramePatch } from "../core/commands/blockMutations";

type SelectedBlock = ReturnType<typeof useSelectedBlock>;

export function useBlockCommands(session: Session, selectedBlock: SelectedBlock) {
  const { environment, selected, selectedIds, select, selectBlock, selectIds, commit, setNotice } =
    session;
  const { pageConfig } = environment;
  const { block, location, canvas, parent } = selectedBlock;

  const insert = (type: string) => {
    const modalId = location?.modalId ?? canvas.modalId;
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

  const patch = (changes: FramePatch) => {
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

  const copy = async () => {
    if (!block) {
      return;
    }

    try {
      await copyBlockToClipboard(block);
    } catch {
      setNotice(t("embedded.failed"));
    }
  };

  const paste = (text: string) => {
    const payload = parseClipboardPayload(
      text,
      environment.resolvedCatalog,
      environment.validateConfig,
    );
    if (!payload) {
      if (text.trim()) {
        setNotice(t("embedded.pasteInvalid"));
      }
      return false;
    }

    if (payload.kind === "page") {
      if (!window.confirm(t("embedded.replace"))) {
        return false;
      }
      if (commit(sanitizeRichTextPage(payload.config))) {
        select(undefined);
        return true;
      }
      return false;
    }

    const next = pasteBlock(
      pageConfig,
      payload.block,
      selected,
      location?.modalId ?? canvas.modalId,
    );
    if (!commit(next.config)) {
      return false;
    }
    selectBlock(next.id);
    return true;
  };

  const selectNeighbor = (delta: 1 | -1) => {
    const id = neighborBlockId(pageConfig, environment.openedModalId, selected, delta);
    if (id) {
      selectBlock(id);
    }
  };

  const selectParent = () => {
    if (parent) {
      selectBlock(parent.id);
    }
  };

  const selectFirstChild = () => {
    const id = firstChildId(block);
    if (id) {
      selectBlock(id);
    }
  };

  const insertCatalogTemplate = (value: CatalogTemplate<QubixNode>) => {
    if (value.kind === "page" && !window.confirm(t("embedded.replace"))) {
      return;
    }

    const modalId = value.kind === "page" ? undefined : (location?.modalId ?? canvas.modalId);
    if (
      commit(
        changeCanvas(pageConfig, modalId, (next) =>
          insertTemplate(next, {
            kind: value.kind,
            blocks: value.blocks,
            selectedBlockId: selected,
          }),
        ),
      )
    ) {
      select(undefined);
    }
  };

  return {
    insert,
    rename,
    duplicate,
    remove,
    patch,
    move,
    copy,
    paste,
    selectNeighbor,
    selectParent,
    selectFirstChild,
    insertTemplate: insertCatalogTemplate,
    edit: () => session.api.openTab("edit"),
    toggleVisibility: () =>
      block && patch({ layout: { hidden: toggleHidden(block, environment.mode ?? "desktop") } }),
  };
}
