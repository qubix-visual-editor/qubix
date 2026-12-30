import { t } from "@qubix-editor/locale";

import styles from "./panel.module.css";

export function PanelLoader() {
  return (
    <span className={styles.loader} role="status">
      {t("embedded.loading")}
    </span>
  );
}
