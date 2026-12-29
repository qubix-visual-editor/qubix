import { t } from "@qubix-editor/locale";
import { useRef, type RefObject } from "react";

import { useEditorSession } from "../provider/editorSession";

import { sheetDragAttribute } from "./usePhoneViewport";

import styles from "./phoneControls.module.css";

const minHeight = 180;
const collapseBelow = 190;
const tapTolerance = 5;

function useSheetDrag(panel: RefObject<HTMLElement | null>) {
  const startRef = useRef<{ y: number; height: number }>(undefined);
  const frameRef = useRef(0);
  const pendingRef = useRef<number | undefined>(undefined);

  function setSheet(height: number) {
    pendingRef.current = height;

    if (frameRef.current) return;

    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;

      if (pendingRef.current != null) {
        panel.current?.style.setProperty("--sheet", `${pendingRef.current}px`);
      }
    });
  }

  function beginDrag(y: number) {
    if (!panel.current) return;

    startRef.current = { y, height: panel.current.offsetHeight };
    panel.current.setAttribute(sheetDragAttribute, "");
  }

  function moveDrag(y: number) {
    if (!startRef.current) return;

    setSheet(Math.max(minHeight, startRef.current.height + startRef.current.y - y));
  }

  function endDrag() {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }

    if (pendingRef.current != null) {
      panel.current?.style.setProperty("--sheet", `${pendingRef.current}px`);
      pendingRef.current = undefined;
    }

    const el = panel.current;

    if (!el?.hasAttribute(sheetDragAttribute)) return;

    el.removeAttribute(sheetDragAttribute);
    el.dispatchEvent(new Event("sheetdragend"));
  }

  function cancelDrag() {
    startRef.current = undefined;
    endDrag();
  }

  function finishDrag(
    y: number,
    collapse: (value: boolean) => void,
    toggleHeight: (height: number) => void,
  ) {
    const origin = startRef.current;

    startRef.current = undefined;

    if (!origin) {
      endDrag();
      return;
    }

    const dy = y - origin.y;

    if (Math.abs(dy) < tapTolerance) {
      pendingRef.current = undefined;
      toggleHeight(origin.height);
    } else if (origin.height - dy < collapseBelow) {
      pendingRef.current = undefined;
      panel.current?.style.removeProperty("--sheet");
      collapse(true);
    }

    endDrag();
  }

  return { beginDrag, moveDrag, cancelDrag, finishDrag };
}

export function PhoneGrip({ panel }: { panel: RefObject<HTMLElement | null> }) {
  const { collapse } = useEditorSession();
  const { beginDrag, moveDrag, cancelDrag, finishDrag } = useSheetDrag(panel);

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
        beginDrag(e.clientY);
      }}
      onPointerMove={(e) => moveDrag(e.clientY)}
      onPointerCancel={cancelDrag}
      onPointerUp={(e) => finishDrag(e.clientY, collapse, toggleHeight)}
    >
      <span />
    </button>
  );
}
