import { Chip, Modal } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { X } from "lucide-react";

import { useEditorChrome } from "@/features/Editor/EditorChromeContext";
import { floatingChromeStyles } from "@/features/Editor/styles";

import { EditorModal } from "@/shared/ui/EditorModal";
import { VERSION } from "@/version";

import { ShortcutsHelpContent } from "./ShortcutsHelpContent";

import styles from "./modal.module.scss";

export function ShortcutsHelpModal() {
  const { shortcutsHelpOpen, closeShortcutsHelp } = useEditorChrome();

  return (
    <EditorModal
      isOpen={shortcutsHelpOpen}
      onClose={closeShortcutsHelp}
      size="full"
      placement="center"
      scroll="inside"
    >
      <Modal.Header>
        <div className={styles.header}>
          <div className={styles.titleRow}>
            <Modal.Heading>{t("sidebar.keyboardShortcuts")}</Modal.Heading>
            <Chip size="sm" variant="soft" color="accent">
              {VERSION}
            </Chip>
          </div>
          <button
            type="button"
            className={floatingChromeStyles.iconButtonInactive}
            onClick={closeShortcutsHelp}
            aria-label={t("sidebar.closePanel")}
          >
            <X className={styles.closeIcon} />
          </button>
        </div>
      </Modal.Header>
      <Modal.Body className={styles.body}>
        <ShortcutsHelpContent />
      </Modal.Body>
    </EditorModal>
  );
}
