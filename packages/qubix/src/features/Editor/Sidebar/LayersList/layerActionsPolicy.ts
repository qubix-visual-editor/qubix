import { getLocale, t } from "@qubix-editor/locale";

import { type QubixNode } from "@/validation";

import { getBlockChildren, isBlockSlot } from "../../lib/isSlot";
import { canMoveSelectedInDirection } from "../../lib/selectionUtils";

export type LayerModalMoveTarget = {
  id: string;
  title: string;
  blocksCount: number;
};

export function countBlocksDeep(blocks: QubixNode[]): number {
  return blocks.reduce((total, block) => {
    const nestedChildren = isBlockSlot(block) ? countBlocksDeep(getBlockChildren(block)) : 0;

    return total + 1 + nestedChildren;
  }, 0);
}

export function buildLayerModalMoveTargets(
  modals: Record<string, { title?: string; blocks: QubixNode[] }>,
  activeModalId: string | null,
): LayerModalMoveTarget[] {
  return Object.entries(modals)
    .filter(([modalId]) => modalId !== activeModalId)
    .map(([modalId, modal]) => ({
      id: modalId,
      title: modal.title?.trim() || modalId,
      blocksCount: countBlocksDeep(modal.blocks),
    }))
    .sort((left, right) => {
      const leftIsEmpty = left.blocksCount === 0;
      const rightIsEmpty = right.blocksCount === 0;

      if (leftIsEmpty !== rightIsEmpty) {
        return Number(leftIsEmpty) - Number(rightIsEmpty);
      }

      return left.title.localeCompare(right.title, getLocale());
    });
}

export function canGroupLayerSelection(
  selectedFrameIds: string[],
  contextBlockId: string,
): boolean {
  return selectedFrameIds.length >= 2 && selectedFrameIds.includes(contextBlockId);
}

export function canUngroupLayerBlock(block: QubixNode): boolean {
  return block.type === "box";
}

export function getLayerActionDisabledKeys({
  layerMoveTargetIds,
  pageBlocks,
  hasModalTargets,
}: {
  layerMoveTargetIds: string[];
  pageBlocks: QubixNode[];
  hasModalTargets: boolean;
}): string[] {
  return [
    ...(canMoveSelectedInDirection(layerMoveTargetIds, pageBlocks, "up") ? [] : ["moveUp"]),
    ...(canMoveSelectedInDirection(layerMoveTargetIds, pageBlocks, "down") ? [] : ["moveDown"]),
    ...(hasModalTargets ? [] : ["moveToModalEmpty"]),
  ];
}

export function formatBlocksCountLabel(count: number): string {
  return t("layers.blocksCount", { count });
}
