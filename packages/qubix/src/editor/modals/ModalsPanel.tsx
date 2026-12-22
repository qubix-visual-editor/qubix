import { t } from "@qubix-editor/locale";
import { AppWindow, FileText, Plus, Trash2 } from "lucide-react";

import { modalTitle } from "../../document/canvas";

import styles from "./modals.module.css";

import type { EmbeddedEnvironment } from "../provider/context";

type Props = {
  environment: EmbeddedEnvironment;
  addModal: () => void;
  removeModal: (modalId: string) => void;
  openModal: (modalId: string) => void;
  openPage: () => void;
};

function ModalRow({
  modalId,
  title,
  current,
  removeModal,
  openModal,
}: {
  modalId: string;
  title: string;
  current: boolean;
  removeModal: (modalId: string) => void;
  openModal: (modalId: string) => void;
}) {
  return (
    <div className={styles.row} data-current={current}>
      <button
        type="button"
        className={styles.item}
        title={t("context.modalTitleWithId", { title, id: modalId })}
        onClick={() => openModal(modalId)}
      >
        <span className={styles.icon}>
          <AppWindow />
        </span>
        <span>{title}</span>
      </button>
      <div className={styles.actions}>
        <button
          type="button"
          title={t("context.deleteModal")}
          aria-label={t("context.deleteAria", { id: title })}
          onClick={() => removeModal(modalId)}
        >
          <Trash2 />
        </button>
      </div>
    </div>
  );
}

export default function ModalsPanel({
  environment,
  addModal,
  removeModal,
  openModal,
  openPage,
}: Props) {
  const modalIds = Object.keys(environment.pageConfig.modals ?? {});
  const openedModalId = environment.openedModalId;

  return (
    <>
      <button type="button" className={styles.add} onClick={addModal}>
        <span className={styles.icon}>
          <Plus />
        </span>
        <span>{t("context.addModal")}</span>
      </button>
      <div className={styles.row} data-current={!openedModalId}>
        <button type="button" className={styles.item} onClick={openPage}>
          <span className={styles.icon}>
            <FileText />
          </span>
          <span>{t("embedded.page")}</span>
        </button>
      </div>
      {modalIds.length ? (
        modalIds.map((modalId) => (
          <ModalRow
            key={modalId}
            modalId={modalId}
            title={modalTitle(environment.pageConfig, modalId)}
            current={openedModalId === modalId}
            removeModal={removeModal}
            openModal={openModal}
          />
        ))
      ) : (
        <p className={styles.empty}>{t("context.emptyModals")}</p>
      )}
    </>
  );
}
