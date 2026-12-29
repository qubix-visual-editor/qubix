import { t } from "@qubix-editor/locale";
import { useRef, type RefObject } from "react";

import { useEditorSession } from "../provider/editorSession";

import styles from "./phoneControls.module.css";

const minHeight = 180;
const collapseBelow = 190;
const tapTolerance = 5;

export function PhoneGrip({ panel }: { panel: RefObject<HTMLElement | null> }) {
  const { collapse } = useEditorSession();
  const start = useRef<{ y: number; height: number }>(undefined);
  function toggleHeight(height: number) {
    panel.current?.style.setProperty("--sheet", height > innerHeight * 0.8 ? "55dvh" : "100dvh");
  }
  return (
    <button
      type="button"
      className={styles.grabber}
      aria-label={t("embedded.expand")}
      onClick={(e) => {
        if (e.detail === 0 && panel.current) toggleHeight(panel.current.offsetHeight);
      }}
      onPointerDown={(e) => {
        if (!panel.current) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = { y: e.clientY, height: panel.current.offsetHeight };
      }}
      onPointerMove={(e) => {
        if (start.current)
          panel.current?.style.setProperty(
            "--sheet",
            Math.max(minHeight, start.current.height + start.current.y - e.clientY) + "px",
          );
      }}
      onPointerCancel={() => {
        start.current = undefined;
      }}
      onPointerUp={(e) => {
        const origin = start.current;
        start.current = undefined;
        if (!origin) return;
        const dy = e.clientY - origin.y;
        if (Math.abs(dy) < tapTolerance) toggleHeight(origin.height);
        else if (origin.height - dy < collapseBelow) {
          panel.current?.style.removeProperty("--sheet");
          collapse(true);
        }
      }}
    >
      <span />
    </button>
  );
}
