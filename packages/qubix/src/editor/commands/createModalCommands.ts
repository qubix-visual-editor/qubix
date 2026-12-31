import { t } from "@qubix-editor/locale";

import { countModalReferences, locate, modalTitle } from "../../document/canvas";
import { liveEditGroup } from "../react/liveEditGroup";

import type { Session } from "../api/useSession";

export function createModalCommands(session: Session) {
  const {
    environment,
    selected,
    select,
    api: { core },
  } = session;
  const { pageConfig } = environment;

  const openModalCanvas = (modalId: string) => {
    if (!pageConfig.modals?.[modalId]) {
      return;
    }

    select(undefined);
    environment.openModal(modalId);
    session.api.openTab("layers");
  };

  const openModalSettings = () => {
    if (!environment.openedModalId) {
      return;
    }

    select(undefined);
    session.api.openTab("edit");
  };

  const openPageCanvas = () => {
    select(undefined);
    environment.closeModal();
    session.api.openTab("layers");
  };

  const addModal = () => {
    const id = core.createModal(t("context.defaultModalTitle"));

    if (typeof id !== "string") {
      return;
    }

    select(undefined);
    environment.openModal(id);
    session.api.openTab("edit");
  };

  const renameModalTitle = (modalId: string, title: string) => {
    core.renameModal(modalId, title, liveEditGroup());
  };

  const removeModal = (modalId: string) => {
    if (!pageConfig.modals?.[modalId]) {
      return;
    }

    const title = modalTitle(pageConfig, modalId);
    const references = countModalReferences(pageConfig, modalId);
    const message = references
      ? `${t("context.confirmDelete", { title })}\n\n${t("context.confirmDeleteWithRefs", {
          count: references,
        })}`
      : t("context.confirmDelete", { title });

    if (!window.confirm(message)) {
      return;
    }

    if (core.removeModal(modalId) !== true) {
      return;
    }

    if (environment.openedModalId === modalId) {
      environment.closeModal();
    }

    if (selected && locate(pageConfig, selected)?.modalId === modalId) {
      select(undefined);
    }
  };

  return {
    addModal,
    renameModal: renameModalTitle,
    removeModal,
    openModalCanvas,
    openModalSettings,
    openPageCanvas,
  };
}
