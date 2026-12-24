import { Modal } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { useUnit } from "effector-react";
import { useEffect, useMemo, type ReactNode } from "react";

import {
  $mode,
  $pageConfig,
  $previewEnabled,
  $activeSelectedFrameId,
  DEFAULT_MODAL_WIDTH,
  getModalBlocks,
  getModalTitle,
  getModalWidth,
  getPreviewModalOverlaySizeClass,
} from "@/features/Editor";
import { PreviewViewport } from "@/features/Editor/PreviewArea/PreviewFlowCanvas/PreviewDeviceContext";

import { useQubixModalRuntime, useRenderQubixNode } from "@/integration";
import { type RenderModalParams } from "@/runtime/publicCatalogTypes";
import { type QubixNode } from "@/validation";
import { EditorModal } from "@/shared/ui/EditorModal";

import styles from "./styles.module.scss";

export type { RenderModalParams } from "@/runtime/publicCatalogTypes";

export function PreviewModalHost({
  renderModal,
}: {
  renderModal?: (params: RenderModalParams) => ReactNode;
}) {
  const { openedModalId, closeModal } = useQubixModalRuntime();
  const previewEnabled = useUnit($previewEnabled);
  const mode = useUnit($mode);
  const pageConfig = useUnit($pageConfig);
  const selectedFrameId = useUnit($activeSelectedFrameId);
  const renderQubixNode = useRenderQubixNode();

  const modalBlocks = useMemo(
    () => (openedModalId ? getModalBlocks(pageConfig, openedModalId) : []),
    [openedModalId, pageConfig],
  );
  const openedModalTitle = openedModalId ? getModalTitle(pageConfig, openedModalId) : undefined;
  const modalWidth = openedModalId ? getModalWidth(pageConfig, openedModalId) : DEFAULT_MODAL_WIDTH;
  const isOpen = previewEnabled && Boolean(openedModalId);
  const modalSizeClass = getPreviewModalOverlaySizeClass(mode, modalWidth);
  const modalContent = (
    <>
      {modalBlocks.length > 0 ? (
        modalBlocks.map((block) => (
          <div key={block.id}>
            {renderQubixNode(block as QubixNode, {
              selectedFrameId,
              mode,
            })}
          </div>
        ))
      ) : (
        <div className={styles.emptyMessage}>{t("preview.modalEmpty")}</div>
      )}
    </>
  );

  useEffect(() => {
    if (!previewEnabled && openedModalId) {
      closeModal();
    }
  }, [closeModal, openedModalId, previewEnabled]);

  if (renderModal) {
    return renderModal({
      isOpen,
      modalId: openedModalId,
      onClose: closeModal,
      mode,
      blocks: modalBlocks,
      content: modalContent,
      width: modalWidth,
    });
  }

  return (
    <EditorModal
      isOpen={isOpen}
      onClose={closeModal}
      placement="center"
      scroll="inside"
      containerClassName={modalSizeClass}
    >
      <Modal.Header>
        <Modal.Heading>
          {openedModalTitle ?? openedModalId ?? t("preview.modalFallbackTitle")}
        </Modal.Heading>
      </Modal.Header>
      <Modal.Body className={styles.modalBody}>
        <PreviewViewport mode={mode}>{modalContent}</PreviewViewport>
      </Modal.Body>
    </EditorModal>
  );
}
