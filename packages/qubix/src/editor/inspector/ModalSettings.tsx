import "../overlayTokens.css";
import "../inspectorHero.css";
import { Input } from "@heroui/react";
import { t } from "@qubix-editor/locale";

import styles from "../editor.module.css";

export default function ModalSettings({
  modalId,
  title,
  onRename,
}: {
  modalId: string;
  title: string;
  onRename: (title: string) => void;
}) {
  return (
    <div
      className={styles.inspector}
      data-inspector=""
      data-theme="light"
      aria-label={t("properties.modalSettingsAria")}
    >
      <div className={styles.field}>
        <span>{t("properties.modalTitle")}</span>
        <Input
          aria-label={t("context.modalNameAria", { id: modalId })}
          variant="secondary"
          fullWidth
          value={title}
          onChange={(event) => onRename(event.target.value)}
        />
      </div>
      <p className={styles.fieldHint}>{t("embedded.pickModal")}</p>
    </div>
  );
}
