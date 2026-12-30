import { canvasFor, changeCanvas, insertBlock, locate } from "../../../document/canvas";
import { isBlockSlot } from "../../../document/isSlot";
import { deepCloneBlock } from "../../../document/tree/cloneUtils";
import { deleteFrame } from "../../../document/tree/deleteFrame";
import { insertIntoParentSlots, moveSiblingInConfig } from "../../../document/tree/parentSlots";
import { findBlockById, updateBlockInTree } from "../../../document/tree/treeUtils";
import { updateFrame } from "../../../document/tree/updateFrame";
import {
  movableSelectedIds,
  selectionSameType,
  topLevelSelectedIds,
  treeOrderIds,
} from "../selection/selection";

import { blockName } from "./blockName";
import { sanitizeRichTextBlock } from "./sanitizeRichTextBlock";

import type { PageConfig, QubixNode } from "../../../validation";

export type FramePatch = Omit<Parameters<typeof updateFrame>[1], "id" | "type">;

export function actionBlockIds(config: PageConfig, selectedIds: string[], id: string) {
  if (selectedIds.includes(id) && selectedIds.length > 1) {
    return movableSelectedIds(config, selectedIds);
  }

  return [id];
}

export function patchTargetIds(config: PageConfig, selectedIds: string[], selected?: string) {
  if (selectedIds.length > 1 && selectionSameType(config, selectedIds)) {
    return selectedIds;
  }

  return selected ? [selected] : [];
}

export function insertNewBlock(
  config: PageConfig,
  modalId: string | undefined,
  node: QubixNode,
  after?: string,
) {
  return changeCanvas(config, modalId, (canvas) =>
    insertBlock(canvas, sanitizeRichTextBlock(node), after),
  );
}

export function renameBlock(
  config: PageConfig,
  environment: Parameters<typeof blockName>[0],
  id: string,
  value: string,
) {
  const source = locate(config, id);

  if (!source) {
    return config;
  }

  const automatic = blockName(environment, { ...source.block, layerTitle: undefined });
  const title = value.trim();
  const layerTitle = title && title !== automatic ? title : undefined;

  if (source.block.layerTitle === layerTitle) {
    return config;
  }

  return changeCanvas(config, source.modalId, (canvas) => ({
    ...canvas,
    blocks: updateBlockInTree(canvas.blocks, id, (node) => ({ ...node, layerTitle })),
  }));
}

export function duplicateBlocks(config: PageConfig, ids: string[]) {
  let next = config;

  const copies: string[] = [];

  for (const id of ids) {
    const source = locate(next, id);

    if (!source) {
      continue;
    }

    const copy = sanitizeRichTextBlock(deepCloneBlock(source.block));

    next = changeCanvas(next, source.modalId, (canvas) => insertBlock(canvas, copy, id));

    copies.push(copy.id);
  }

  return { config: next, copies };
}

export function removeBlocks(config: PageConfig, ids: string[]) {
  let next = config;

  for (const id of ids) {
    const current = locate(next, id);

    if (!current) {
      continue;
    }

    next = changeCanvas(next, current.modalId, (canvas) => deleteFrame(canvas, id));
  }

  return next;
}

export type SelectionPatch = FramePatch | ((block: QubixNode) => FramePatch);

export function patchBlocks(config: PageConfig, ids: string[], changes: SelectionPatch) {
  let next = config;

  for (const id of ids) {
    const current = locate(next, id);

    if (!current) {
      continue;
    }

    next = changeCanvas(next, current.modalId, (canvas) =>
      updateFrame(canvas, {
        ...(typeof changes === "function" ? changes(current.block) : changes),
        id,
        type: current.block.type,
      }),
    );

    const patched = locate(next, id);

    if (!patched) {
      continue;
    }

    const sanitized = sanitizeRichTextBlock(patched.block);

    if (sanitized !== patched.block) {
      next = changeCanvas(next, patched.modalId, (canvas) => ({
        ...canvas,
        blocks: updateBlockInTree(canvas.blocks, id, () => sanitized),
      }));
    }
  }

  return next;
}

export function pasteBlock(
  config: PageConfig,
  block: QubixNode,
  afterId?: string,
  modalId?: string,
) {
  const pasted = sanitizeRichTextBlock(deepCloneBlock(block));
  const source = afterId ? locate(config, afterId) : null;
  const targetModalId = source?.modalId ?? modalId;

  return {
    id: pasted.id,
    config: changeCanvas(config, targetModalId, (canvas) => {
      const location = afterId ? findBlockById(canvas.blocks, afterId) : null;

      if (location && isBlockSlot(location.block)) {
        return insertIntoParentSlots(canvas, location.block.id, pasted) ?? canvas;
      }

      return insertBlock(canvas, pasted, afterId);
    }),
  };
}

export function moveSelectedBlocks(config: PageConfig, ids: string[], direction: 1 | -1) {
  if (!ids.length) {
    return config;
  }

  const first = locate(config, ids[0]);

  if (!first || ids.some((id) => locate(config, id)?.modalId !== first.modalId)) {
    return config;
  }

  const blocks = canvasFor(config, first.modalId).blocks;
  const ordered = treeOrderIds(blocks, topLevelSelectedIds(blocks, ids));
  const sequence = direction < 0 ? ordered : [...ordered].reverse();

  let next = config;

  for (const id of sequence) {
    const current = locate(next, id);

    if (!current) {
      continue;
    }

    next = changeCanvas(next, current.modalId, (canvas) =>
      moveSiblingInConfig(canvas, id, direction),
    );
  }

  return next;
}

export function selectionAfterRemove(
  next: PageConfig,
  selectedIds: string[],
  selected: string | undefined,
  parentId: string | undefined,
) {
  const remaining = selectedIds.filter((id) => locate(next, id));

  if (remaining.length) {
    return {
      ids: remaining,
      active: remaining.includes(selected ?? "") ? selected : remaining.at(-1),
    };
  }

  if (parentId && locate(next, parentId)) {
    return { ids: [parentId], active: parentId };
  }

  return { ids: [] as string[], active: undefined };
}
