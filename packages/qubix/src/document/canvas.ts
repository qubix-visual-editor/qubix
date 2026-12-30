import { DEFAULT_MODAL_WIDTH } from "../validation";

import { getBlockChildren } from "./isSlot";
import { insertAfterBlockLocation } from "./tree/parentSlots";
import { findBlockById } from "./tree/treeUtils";

import type { PageConfig, QubixNode } from "../validation";

export function canvasFor(config: PageConfig, modalId?: string): PageConfig {
  return modalId && config.modals?.[modalId]
    ? { ...config, blocks: config.modals[modalId].blocks }
    : config;
}

export function modalTitle(config: PageConfig, modalId: string) {
  return config.modals?.[modalId]?.title?.trim() || modalId;
}

export function activeCanvas(config: PageConfig, openedModalId: string | null) {
  const modal = openedModalId ? config.modals?.[openedModalId] : undefined;

  if (openedModalId && modal) {
    return {
      modalId: openedModalId,
      blocks: modal.blocks,
      title: modalTitle(config, openedModalId),
    };
  }

  return {
    modalId: undefined,
    blocks: config.blocks,
    title: undefined,
  };
}

export function changeCanvas(
  config: PageConfig,
  modalId: string | undefined,
  change: (canvas: PageConfig) => PageConfig,
): PageConfig {
  const canvas = canvasFor(config, modalId);
  const next = change(canvas);

  if (next === canvas || !modalId) return next === canvas ? config : next;

  return {
    ...config,
    modals: { ...config.modals, [modalId]: { ...config.modals?.[modalId], blocks: next.blocks } },
  };
}

export function locate(config: PageConfig, id: string | undefined) {
  if (!id) return null;

  const root = findBlockById(config.blocks, id);

  if (root) return { ...root, modalId: undefined };

  for (const [modalId, modal] of Object.entries(config.modals ?? {})) {
    const location = findBlockById(modal.blocks, id);

    if (location) return { ...location, modalId };
  }

  return null;
}

export function ancestorChain(config: PageConfig, id: string | undefined): QubixNode[] {
  const location = locate(config, id);

  if (!location) return [];

  const chain: QubixNode[] = [];

  let nodes = canvasFor(config, location.modalId).blocks;

  for (const index of location.path) {
    const node = nodes[index];

    if (!node) break;

    chain.push(node);
    nodes = getBlockChildren(node);
  }

  return chain;
}

export function insertBlock(config: PageConfig, block: QubixNode, after?: string) {
  const location = findBlockById(config.blocks, after ?? "");

  return location
    ? insertAfterBlockLocation(config, location, block)
    : { ...config, blocks: [...config.blocks, block] };
}

export function addModal(config: PageConfig, modalId: string, title: string) {
  return {
    modalId,
    config: {
      ...config,
      modals: {
        ...config.modals,
        [modalId]: {
          blocks: [],
          title,
          width: DEFAULT_MODAL_WIDTH,
        },
      },
    },
  };
}

export function renameModal(config: PageConfig, modalId: string, title: string) {
  const modal = config.modals?.[modalId];

  if (!modal) return config;

  const nextTitle = title.trim() ? title : undefined;

  if ((modal.title ?? undefined) === nextTitle) return config;

  return {
    ...config,
    modals: {
      ...config.modals,
      [modalId]: { ...modal, title: nextTitle },
    },
  };
}

export function deleteModal(config: PageConfig, modalId: string) {
  if (!config.modals?.[modalId]) return config;

  const modals = { ...config.modals };

  delete modals[modalId];

  return { ...config, modals };
}

export function countModalReferences(config: PageConfig, modalId: string) {
  const escaped = modalId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`modal://${escaped}(?![\\w-])`, "gi");

  return JSON.stringify(config).match(pattern)?.length ?? 0;
}
