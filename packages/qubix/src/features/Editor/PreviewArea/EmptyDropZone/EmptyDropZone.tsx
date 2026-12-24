import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { useUnit } from "effector-react";
import { useDrop } from "react-dnd";

import { type ComponentDragItem } from "../../lib/layerDnDTypes";
import { frameAdded } from "../../models";

import styles from "./styles.module.scss";

function EmptyCanvasIllustration({ active }: { active: boolean }) {
  return (
    <svg
      className={clsx(styles.illustration, active && styles.illustrationActive)}
      viewBox="0 0 140 112"
      fill="none"
      aria-hidden
    >
      <rect
        className={styles.illustPage}
        x="22"
        y="14"
        width="96"
        height="84"
        rx="10"
        strokeWidth="1.5"
      />
      <rect className={styles.illustBlock} x="34" y="26" width="72" height="12" rx="4" />
      <rect className={styles.illustBlockMuted} x="34" y="46" width="44" height="28" rx="5" />
      <rect className={styles.illustBlockMuted} x="84" y="46" width="22" height="28" rx="5" />
      <rect className={styles.illustAccent} x="34" y="82" width="56" height="6" rx="3" />
      <g className={styles.illustCube}>
        <path d="M108 22 120 15v18l-12 7V22Z" />
        <path d="M120 15 132 22v18l-12 7V15Z" />
        <path d="M108 22 120 15l12 7-12 7-12-7Z" />
      </g>
    </svg>
  );
}

export function EmptyDropZone() {
  const addFrame = useUnit(frameAdded);

  const [{ isOver, isDragging }, drop] = useDrop(
    () => ({
      accept: "component",
      drop: ({ componentType }: ComponentDragItem) => {
        const position = { rootLevelIndex: 0 };

        addFrame({
          componentType,
          position,
        });
      },
      collect: (monitor) => ({
        isOver: monitor.isOver(),
        isDragging: monitor.getItemType() === "component",
      }),
    }),
    [addFrame],
  );

  const isActive = isDragging && isOver;

  return (
    <div
      ref={(node) => {
        drop(node);
      }}
      className={styles.root}
    >
      <div
        className={clsx(
          styles.dropTarget,
          isDragging && styles.dropTargetDragging,
          isActive ? styles.dropTargetActive : styles.dropTargetIdle,
        )}
      >
        <div className={styles.wash} aria-hidden />
        <div className={styles.content}>
          <div className={styles.iconWrap}>
            <EmptyCanvasIllustration active={isActive} />
          </div>
          <div className={styles.textBlock}>
            <div className={styles.title}>
              {isActive ? t("preview.emptyActiveDrop") : t("preview.emptyDefault")}
            </div>
            <p className={clsx(styles.subtitle, isActive && styles.subtitleHidden)}>
              {t("preview.emptyHint")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
