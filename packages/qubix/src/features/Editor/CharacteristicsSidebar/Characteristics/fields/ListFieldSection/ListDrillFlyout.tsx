import { t } from "@qubix-editor/locale";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import { EDITOR_INSPECTOR_WIDTH, EDITOR_SIDEBAR_PANEL_GAP } from "../../../../layoutConstants";
import { floatingChromeStyles } from "../../../../styles";
import { useListDrill } from "../../list/ListDrillContext";
import { type CharacteristicsContext } from "../../types";

import { ListItemDrillView } from "./ListItemDrillView";

import styles from "./ListDrillFlyout.module.scss";

type ListDrillFlyoutProps = {
  rootCtx: CharacteristicsContext;
  title: string;
};

export function ListDrillFlyout({ rootCtx, title }: ListDrillFlyoutProps) {
  const { reset } = useListDrill();
  const flyoutRef = useRef<HTMLDivElement>(null);
  const host =
    typeof document !== "undefined"
      ? document.querySelector<HTMLElement>("[data-editor-right-chrome]")
      : null;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      reset();
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (flyoutRef.current?.contains(target)) return;
      if (target.closest("[data-editor-chrome]")) return;
      reset();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [reset]);

  if (!host) {
    return null;
  }

  return createPortal(
    <div
      ref={flyoutRef}
      className={styles.flyout}
      style={{
        width: EDITOR_INSPECTOR_WIDTH,
        right: `calc(100% + ${EDITOR_SIDEBAR_PANEL_GAP}px)`,
      }}
      role="dialog"
      aria-label={title}
      data-editor-chrome
    >
      <div className={styles.header}>
        <div className={styles.headerRow}>
          <h2 className={styles.title} title={title}>
            {title}
          </h2>
          <button
            type="button"
            className={floatingChromeStyles.iconButtonInactive}
            onClick={reset}
            aria-label={t("sidebar.closePanel")}
          >
            <X className={styles.closeIcon} />
          </button>
        </div>
      </div>
      <div className={styles.content}>
        <ListItemDrillView rootCtx={rootCtx} embedded />
      </div>
    </div>,
    host,
  );
}
