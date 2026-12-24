import { t } from "@qubix-editor/locale";
import { useUnit } from "effector-react";
import { useCallback, useMemo, useState } from "react";

import {
  $activeModalId,
  $pageConfig,
  $pageConfigModals,
  activeModalChanged,
  getActiveCanvasLabel,
  modalAdded,
  modalDeleted,
  modalTitleChanged,
} from "../models";

import { countModalReferences } from "./modalReferences";

export type ConfirmFn = (message: string) => boolean;

export type ContextSwitcherState = {
  activeModalId: string | null;
  currentCanvasLabel: string;
  draftTitle: string;
  editingModalId: string | null;
  isContextMenuOpen: boolean;
  isModalContext: boolean;
  modalIds: string[];
};

export type ContextSwitcherActions = {
  addModal: () => void;
  closeRename: () => void;
  openRename: (modalId: string) => void;
  removeModal: (modalId: string) => void;
  saveRename: (modalId: string) => void;
  setDraftTitle: (title: string) => void;
  setIsContextMenuOpen: (value: boolean | ((open: boolean) => boolean)) => void;
  switchToMainPage: () => void;
  switchToModal: (modalId: string) => void;
  getModalDisplayTitle: (modalId: string) => string;
};

export function buildDeleteModalConfirmMessage(modalTitle: string, references: number): string {
  const baseMessage = t("context.confirmDelete", { title: modalTitle });

  if (!references) {
    return baseMessage;
  }

  return `${baseMessage}\n\n${t("context.confirmDeleteWithRefs", { count: references })}`;
}

export function confirmModalRemoval({
  config,
  modalId,
  getModalDisplayTitle,
  confirm,
}: {
  config: Parameters<typeof countModalReferences>[0];
  modalId: string;
  getModalDisplayTitle: (modalId: string) => string;
  confirm: ConfirmFn;
}): boolean {
  const references = countModalReferences(config, modalId);
  const message = buildDeleteModalConfirmMessage(getModalDisplayTitle(modalId), references);

  return confirm(message);
}

export function applyModalRename({
  modalId,
  draftTitle,
  changeModalTitle,
  closeRename,
}: {
  modalId: string;
  draftTitle: string;
  changeModalTitle: (params: { modalId: string; title: string }) => void;
  closeRename: () => void;
}): void {
  changeModalTitle({ modalId, title: draftTitle });
  closeRename();
}

export function applyModalRemoval({
  modalId,
  confirmDeleteModal,
  deleteModal,
}: {
  modalId: string;
  confirmDeleteModal: (modalId: string) => boolean;
  deleteModal: (modalId: string) => void;
}): boolean {
  if (!confirmDeleteModal(modalId)) {
    return false;
  }

  deleteModal(modalId);
  return true;
}

export function useContextSwitcher({
  confirm = window.confirm,
}: {
  confirm?: ConfirmFn;
} = {}): {
  state: ContextSwitcherState;
  actions: ContextSwitcherActions;
} {
  const pageConfig = useUnit($pageConfig);
  const modals = useUnit($pageConfigModals);
  const activeModalId = useUnit($activeModalId);
  const setActiveModalId = useUnit(activeModalChanged);
  const addModal = useUnit(modalAdded);
  const deleteModal = useUnit(modalDeleted);
  const changeModalTitle = useUnit(modalTitleChanged);

  const [isContextMenuOpen, setIsContextMenuOpen] = useState(false);
  const [editingModalId, setEditingModalId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");

  const modalIds = useMemo(() => Object.keys(modals), [modals]);
  const isModalContext = activeModalId !== null;
  const currentCanvasLabel = getActiveCanvasLabel(pageConfig, activeModalId);

  const getModalDisplayTitle = useCallback(
    (modalId: string) => modals[modalId]?.title?.trim() || modalId,
    [modals],
  );

  const confirmDeleteModal = useCallback(
    (modalId: string): boolean => {
      return confirmModalRemoval({
        config: pageConfig,
        modalId,
        getModalDisplayTitle,
        confirm,
      });
    },
    [confirm, getModalDisplayTitle, pageConfig],
  );

  const openRename = useCallback(
    (modalId: string) => {
      setEditingModalId(modalId);
      setDraftTitle(modals[modalId]?.title ?? "");
    },
    [modals],
  );

  const closeRename = useCallback(() => {
    setEditingModalId(null);
    setDraftTitle("");
  }, []);

  const saveRename = useCallback(
    (modalId: string) => {
      applyModalRename({
        modalId,
        draftTitle,
        changeModalTitle,
        closeRename,
      });
    },
    [changeModalTitle, closeRename, draftTitle],
  );

  const switchToMainPage = useCallback(() => {
    setActiveModalId(null);
    setIsContextMenuOpen(false);
  }, [setActiveModalId]);

  const switchToModal = useCallback(
    (modalId: string) => {
      setActiveModalId(modalId);
      setIsContextMenuOpen(false);
    },
    [setActiveModalId],
  );

  const removeModal = useCallback(
    (modalId: string) => {
      applyModalRemoval({
        modalId,
        confirmDeleteModal,
        deleteModal,
      });
    },
    [confirmDeleteModal, deleteModal],
  );

  return {
    state: {
      activeModalId,
      currentCanvasLabel,
      draftTitle,
      editingModalId,
      isContextMenuOpen,
      isModalContext,
      modalIds,
    },
    actions: {
      addModal,
      closeRename,
      getModalDisplayTitle,
      openRename,
      removeModal,
      saveRename,
      setDraftTitle,
      setIsContextMenuOpen,
      switchToMainPage,
      switchToModal,
    },
  };
}
