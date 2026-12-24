import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { floatingChromeStyles } from "@/features/Editor/styles";

import styles from "./styles.module.scss";

type HistoryControlsProps = {
  canUndo: boolean;
  canRedo: boolean;
  goLeft: () => void;
  goRight: () => void;
};

export function HistoryControls({ canUndo, canRedo, goLeft, goRight }: HistoryControlsProps) {
  return (
    <div className={styles.root}>
      <button
        type="button"
        className={clsx(floatingChromeStyles.iconButtonInactive, styles.historyButton)}
        disabled={!canUndo}
        aria-label={t("history.back")}
        onClick={goLeft}
      >
        <ChevronLeft className={styles.icon} />
      </button>
      <button
        type="button"
        className={clsx(floatingChromeStyles.iconButtonInactive, styles.historyButton)}
        disabled={!canRedo}
        aria-label={t("history.forward")}
        onClick={goRight}
      >
        <ChevronRight className={styles.icon} />
      </button>
    </div>
  );
}
