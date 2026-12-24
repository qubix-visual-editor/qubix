import { t } from "@qubix-editor/locale";
import { createEvent, createStore, sample, type StoreWritable } from "effector";

import {
  DEFAULT_MODAL_WIDTH,
  resolveModalWidth,
  type ModalWidth,
  type QubixNode,
} from "@/validation";

import { type EditorModalConfig, type EditorPageConfig } from "./editorPageConfig";

export function getModals(config: EditorPageConfig): Record<string, EditorModalConfig> {
  return config.modals;
}

export function getModalBlocks(config: EditorPageConfig, modalId: string): QubixNode[] {
  return getModals(config)[modalId]?.blocks ?? [];
}

export function getModalTitle(config: EditorPageConfig, modalId: string): string | undefined {
  return getModals(config)[modalId]?.title;
}

export function getModalWidth(config: EditorPageConfig, modalId: string): ModalWidth {
  return resolveModalWidth(getModals(config)[modalId]?.width);
}

export function getActiveCanvasLabel(
  config: EditorPageConfig,
  activeModalId: string | null,
): string {
  if (!activeModalId) {
    return t("context.pageLabel");
  }

  const modalTitle = getModalTitle(config, activeModalId)?.trim();

  return modalTitle || activeModalId;
}

function createDefaultModalTitle(modalId: string): string {
  const suffix = modalId.match(/\d+$/)?.[0];

  return suffix
    ? t("context.defaultModalTitleNumbered", { n: suffix })
    : t("context.defaultModalTitle");
}

function getNextModalId(config: EditorPageConfig): string {
  const modals = getModals(config);
  let candidate = `modal-${crypto.randomUUID()}`;

  while (modals[candidate]) {
    candidate = `modal-${crypto.randomUUID()}`;
  }

  return candidate;
}

export function getCanvasBlocks(
  config: EditorPageConfig,
  activeModalId: string | null,
): QubixNode[] {
  if (!activeModalId) {
    return config.blocks;
  }

  return getModalBlocks(config, activeModalId);
}

export function updateCanvasConfig(
  config: EditorPageConfig,
  activeModalId: string | null,
  updater: (canvasConfig: EditorPageConfig) => EditorPageConfig,
): EditorPageConfig {
  if (!activeModalId) {
    const next = updater(config);
    return {
      ...config,
      ...next,
      modals: getModals(config),
    };
  }

  const modalEntry = getModals(config)[activeModalId] ?? { blocks: [] };
  const modalBlocks = modalEntry.blocks;
  const nextCanvasConfig = updater({
    ...config,
    blocks: modalBlocks,
  });

  return {
    ...config,
    modals: {
      ...getModals(config),
      [activeModalId]: {
        ...modalEntry,
        blocks: nextCanvasConfig.blocks,
      },
    },
  };
}

export const $activeModalId = createStore<string | null>(null);

export const activeModalChanged = createEvent<string | null>();
export const modalAdded = createEvent<void>();
const modalCreateRequested = createEvent<string>();
export const modalDeleted = createEvent<string>();
export const modalTitleChanged = createEvent<{ modalId: string; title: string }>();
export const modalWidthChanged = createEvent<{ modalId: string; width: ModalWidth }>();

export function bindPageConfigModals(pageConfigStore: StoreWritable<EditorPageConfig>): void {
  pageConfigStore
    .on(modalCreateRequested, (config, modalId) => {
      return {
        ...config,
        modals: {
          ...getModals(config),
          [modalId]: {
            blocks: [],
            title: createDefaultModalTitle(modalId),
            width: DEFAULT_MODAL_WIDTH,
          },
        },
      };
    })
    .on(modalDeleted, (config, modalId) => {
      const modals = getModals(config);
      if (!modals[modalId]) {
        return config;
      }

      const nextModals = { ...modals };
      delete nextModals[modalId];

      return {
        ...config,
        modals: nextModals,
      };
    })
    .on(modalTitleChanged, (config, { modalId, title }) => {
      const modalEntry = getModals(config)[modalId];
      const normalizedTitle = title.trim();

      if (!modalEntry) {
        return config;
      }

      return {
        ...config,
        modals: {
          ...getModals(config),
          [modalId]: {
            ...modalEntry,
            title: normalizedTitle || undefined,
          },
        },
      };
    })
    .on(modalWidthChanged, (config, { modalId, width }) => {
      const modalEntry = getModals(config)[modalId];

      if (!modalEntry) {
        return config;
      }

      const nextWidth = resolveModalWidth(width);

      if (modalEntry.width === nextWidth) {
        return config;
      }

      return {
        ...config,
        modals: {
          ...getModals(config),
          [modalId]: {
            ...modalEntry,
            width: nextWidth,
          },
        },
      };
    });

  sample({
    clock: modalAdded,
    source: pageConfigStore,
    fn: (pageConfig) => getNextModalId(pageConfig),
    target: modalCreateRequested,
  });

  sample({
    clock: modalCreateRequested,
    target: activeModalChanged,
  });

  sample({
    clock: modalDeleted,
    source: $activeModalId,
    fn: (activeModalId, deletedModalId) =>
      activeModalId === deletedModalId ? null : activeModalId,
    target: activeModalChanged,
  });
}

$activeModalId.on(activeModalChanged, (_, id) => id);
