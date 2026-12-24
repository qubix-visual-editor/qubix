import { t } from "@qubix-editor/locale";
import clsx from "clsx";

import { floatingChromeStyles } from "../../../styles";

import styles from "./styles.module.scss";

type PreviewToggleProps = {
  previewEnabled: boolean;
  onToggle: (enabled: boolean) => void;
};

export function PreviewToggle({ previewEnabled, onToggle }: PreviewToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={previewEnabled}
      aria-label={t("preview.modeAriaLabel")}
      onClick={() => onToggle(!previewEnabled)}
      className={clsx(styles.toggleButton, floatingChromeStyles.chromeHover)}
    >
      <span
        className={clsx(
          styles.toggleTrack,
          previewEnabled ? styles.toggleTrackOn : styles.toggleTrackOff,
        )}
      >
        <span className={styles.toggleThumb} />
      </span>
      <span className={styles.toggleLabel}>{t("preview.modeLabel")}</span>
    </button>
  );
}
