import { t } from "@qubix-editor/locale";
import { useUnit } from "effector-react";
import { Eye, EyeOff } from "lucide-react";
import { type Key, type ReactNode, useMemo } from "react";

import { isMacPlatform } from "@/lib/keyModifiers";

import { type QubixNode } from "@/validation";

import { copyBlockToClipboard } from "../../lib/clipboardParser";
import {
  getLayerMoveTargetIds,
  sortSelectedIdsForLayerMove,
} from "../../lib/selectionUtils";
import {
  $activeModalId,
  $pageBlockTree,
  $pageConfigModals,
  $selectedFrameIds,
  frameDeleted,
  frameDuplicated,
  frameMovedDown,
  frameMovedToModalRequested,
  frameMovedToPageRequested,
  frameMovedUp,
  frameUngrouped,
  framesGrouped,
  frameVisibilityToggled,
} from "../../models";

import {
  buildLayerModalMoveTargets,
  canGroupLayerSelection,
  canUngroupLayerBlock,
  formatBlocksCountLabel,
  getLayerActionDisabledKeys,
} from "./layerActionsPolicy";

type MenuAction =
  | "moveUp"
  | "moveDown"
  | "moveToModal"
  | "moveToPage"
  | "copy"
  | "duplicate"
  | "group"
  | "ungroup"
  | "toggleVisibility"
  | "delete";

type DirectMenuAction = Exclude<MenuAction, "copy" | "moveToModal">;
type MoveToModalAction = `moveToModal:${string}` | "moveToModalEmpty";

export type MenuItemConfig = {
  key: MenuAction | MoveToModalAction;
  label: string;
  startContent: ReactNode;
  description?: string;
  shortcut?: string;
  danger?: boolean;
};

export type MenuSectionConfig = {
  key: string;
  showDivider?: boolean;
  items: MenuItemConfig[];
};

type UseLayerActionsMenuParams = {
  block: QubixNode;
  blockId: string;
  isHidden: boolean;
  hideVisibilityAction?: boolean;
  onClose: () => void;
};

export function useLayerActionsMenu({
  block,
  blockId,
  isHidden,
  hideVisibilityAction = false,
  onClose,
}: UseLayerActionsMenuParams) {
  const moveUp = useUnit(frameMovedUp);
  const moveDown = useUnit(frameMovedDown);
  const pageBlocks = useUnit($pageBlockTree);
  const selectedFrameIds = useUnit($selectedFrameIds);
  const pageConfigModals = useUnit($pageConfigModals);
  const activeModalId = useUnit($activeModalId);
  const duplicateFrame = useUnit(frameDuplicated);
  const deleteFrame = useUnit(frameDeleted);
  const ungroupFrame = useUnit(frameUngrouped);
  const groupFrames = useUnit(framesGrouped);
  const toggleVisibility = useUnit(frameVisibilityToggled);
  const moveFrameToModal = useUnit(frameMovedToModalRequested);
  const moveFrameToPage = useUnit(frameMovedToPageRequested);

  const mod = useMemo(() => (isMacPlatform() ? "⌘" : "Ctrl"), []);

  const modalTargetItems = useMemo(() => {
    const targets = buildLayerModalMoveTargets(pageConfigModals, activeModalId);

    if (targets.length === 0) {
      return [
        {
          key: "moveToModalEmpty" as const,
          label: t("layers.noModals"),
          startContent: "○",
        },
      ] satisfies MenuItemConfig[];
    }

    return targets.map(
      (target) =>
        ({
          key: `moveToModal:${target.id}` as MoveToModalAction,
          label: target.title,
          description: formatBlocksCountLabel(target.blocksCount),
          startContent: "▣",
        }) satisfies MenuItemConfig,
    );
  }, [activeModalId, pageConfigModals]);

  const layerMoveTargetIds = useMemo(
    () => getLayerMoveTargetIds(selectedFrameIds, blockId),
    [blockId, selectedFrameIds],
  );

  const canGroupSelection = canGroupLayerSelection(selectedFrameIds, blockId);

  const disabledKeys = getLayerActionDisabledKeys({
    layerMoveTargetIds,
    pageBlocks,
    hasModalTargets: !modalTargetItems.some((item) => item.key === "moveToModalEmpty"),
  });

  const actionMap: Record<DirectMenuAction, () => void> = {
    moveUp: () => {
      sortSelectedIdsForLayerMove(layerMoveTargetIds, pageBlocks, "up").forEach((id) => {
        moveUp(id);
      });
    },
    moveDown: () => {
      sortSelectedIdsForLayerMove(layerMoveTargetIds, pageBlocks, "down").forEach((id) => {
        moveDown(id);
      });
    },
    duplicate: () => duplicateFrame(blockId),
    group: () => groupFrames(selectedFrameIds),
    ungroup: () => ungroupFrame(blockId),
    toggleVisibility: () => toggleVisibility(blockId),
    delete: () => deleteFrame(blockId),
    moveToPage: () => moveFrameToPage(blockId),
  };

  const actionSections: MenuSectionConfig[] = [
    {
      key: "move",
      showDivider: true,
      items: [
        { key: "moveUp", label: t("layers.moveUp"), startContent: "↑", shortcut: `${mod} ]` },
        { key: "moveDown", label: t("layers.moveDown"), startContent: "↓", shortcut: `${mod} [` },
        { key: "moveToModal", label: t("layers.moveToModal"), startContent: "↗" },
        ...(activeModalId
          ? [{ key: "moveToPage" as const, label: t("layers.moveToPage"), startContent: "↙" }]
          : []),
      ],
    },
    {
      key: "base-actions",
      showDivider: true,
      items: [
        {
          key: "copy",
          label: t("layers.copy"),
          startContent: "⧉",
          shortcut: `${mod} C`,
        },
        {
          key: "duplicate",
          label: t("layers.duplicate"),
          startContent: "⊕",
          shortcut: `${mod} D`,
        },
        ...(canGroupSelection
          ? [
              {
                key: "group" as const,
                label: t("layers.group"),
                startContent: "⤵",
                shortcut: `${mod} G`,
              },
            ]
          : []),
        ...(canUngroupLayerBlock(block)
          ? [
              {
                key: "ungroup" as const,
                label: t("layers.ungroup"),
                startContent: "⤴",
                shortcut: `${mod} Shift G`,
              },
            ]
          : []),
      ],
    },
    ...(!hideVisibilityAction
      ? [
          {
            key: "visibility",
            showDivider: true,
            items: [
              {
                key: "toggleVisibility" as const,
                label: isHidden ? t("layers.show") : t("layers.hide"),
                startContent: isHidden ? (
                  <Eye size={14} strokeWidth={2} aria-hidden />
                ) : (
                  <EyeOff size={14} strokeWidth={2} aria-hidden />
                ),
              },
            ],
          },
        ]
      : []),
    {
      key: "delete",
      items: [
        {
          key: "delete",
          label: t("layers.delete"),
          startContent: "✕",
          shortcut: t("shortcuts.key.delete"),
          danger: true,
        },
      ],
    },
  ];

  const handleCopy = () => {
    copyBlockToClipboard(block);
  };

  const handleAction = (key: Key) => {
    if (typeof key !== "string") {
      return;
    }

    if (key.startsWith("moveToModal:")) {
      const targetModalId = key.replace("moveToModal:", "");

      if (!targetModalId) {
        return;
      }

      moveFrameToModal({ blockId, targetModalId });
      onClose();
      return;
    }

    if (key === "moveToModalEmpty") {
      return;
    }

    if (key === "copy") {
      void handleCopy();
      onClose();
      return;
    }

    actionMap[key as DirectMenuAction]?.();
    onClose();
  };

  return {
    actionSections,
    modalTargetItems,
    disabledKeys,
    handleAction,
  };
}
