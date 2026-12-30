import { t } from "@qubix-editor/locale";
import { useLayoutEffect, useRef, type PointerEvent, type RefObject } from "react";

import { useEditorSession } from "../provider/editorSession";

import { nearestSnap, sheetOffsets, type SheetSnap } from "./phoneSheetSnap";

import styles from "./phoneControls.module.css";

type Drag = {
  id: number;
  surface: HTMLElement;
  start: number;
  last: number;
  time: number;
  velocity: number;
  y: number;
  offsets: ReturnType<typeof sheetOffsets>;
};

function translate(y: number) {
  return `translate3d(0, ${y}px, 0)`;
}

export function PhoneGrip({ sheetRef }: { sheetRef: RefObject<HTMLElement | null> }) {
  const { collapse } = useEditorSession();
  const drag = useRef<Drag | null>(null);
  const frame = useRef<number | null>(null);
  const animation = useRef<Animation | null>(null);

  function cancelFrame() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);

    frame.current = null;
  }

  useLayoutEffect(() => {
    const sheet = sheetRef.current;

    return () => {
      cancelFrame();
      animation.current?.cancel();
      sheet?.removeAttribute("data-moving");
      (sheet?.firstElementChild as HTMLElement | null)?.style.removeProperty("transform");
    };
  }, [sheetRef]);

  function settle(sheet: HTMLElement, snap: SheetSnap, from: number, to: number) {
    const surface = sheet.firstElementChild as HTMLElement;

    // When the animation ends, keep the sheet offscreen until React hides it.
    if (snap === "closed") surface.style.transform = translate(to);

    const finish = () => {
      animation.current = null;

      if (snap === "closed") return collapse(true);

      surface.style.removeProperty("transform");
      sheet.removeAttribute("data-moving");
      sheet.toggleAttribute("data-expanded", snap === "expanded");
    };

    if (from === to || !surface.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();

      return;
    }

    sheet.setAttribute("data-moving", "");
    animation.current = surface.animate(
      [{ transform: translate(from) }, { transform: translate(to) }],
      { duration: 280, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    animation.current.onfinish = finish;
  }

  function release(id: number, cancelled: boolean) {
    const state = drag.current;
    const sheet = sheetRef.current;

    if (!state || state.id !== id || !sheet) return;

    cancelFrame();
    drag.current = null;

    if (!sheet.hasAttribute("data-moving")) return;

    if (cancelled) {
      settle(sheet, sheet.hasAttribute("data-expanded") ? "expanded" : "half", state.y, 0);

      return;
    }

    const snap = nearestSnap(state.offsets, state.y, state.velocity);

    settle(sheet, snap, state.y, state.offsets[snap]);
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    const sheet = sheetRef.current;

    if (!sheet || drag.current || event.button !== 0) return;

    event.currentTarget.setPointerCapture(event.pointerId);

    const offsets = sheetOffsets(sheet);
    const surface = sheet.firstElementChild as HTMLElement;
    const start = animation.current
      ? surface.getBoundingClientRect().top - sheet.getBoundingClientRect().top
      : 0;

    if (animation.current) {
      animation.current.cancel();
      animation.current = null;
      surface.style.setProperty("transform", translate(start));
    }

    drag.current = {
      id: event.pointerId,
      surface,
      start: event.clientY - start,
      last: event.clientY,
      time: event.timeStamp,
      velocity: 0,
      y: start,
      offsets,
    };
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const state = drag.current;
    const sheet = sheetRef.current;

    if (!state || state.id !== event.pointerId || !sheet) return;

    const y = event.clientY - state.start;

    if (!sheet.hasAttribute("data-moving")) {
      if (Math.abs(y) < 5) return;

      sheet.setAttribute("data-moving", "");
    }

    const dt = event.timeStamp - state.time;

    if (dt > 0) state.velocity = (event.clientY - state.last) / dt;

    state.last = event.clientY;
    state.time = event.timeStamp;
    state.y = Math.max(state.offsets.expanded, Math.min(state.offsets.closed, y));

    if (frame.current !== null) return;

    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      state.surface.style.setProperty("transform", translate(state.y));
    });
  }

  return (
    <button
      type="button"
      className={styles.grabber}
      aria-label={t("embedded.expand")}
      onClick={(event) => {
        const sheet = sheetRef.current;

        if (event.detail !== 0 || !sheet || animation.current) return;

        const snap = sheet.hasAttribute("data-expanded") ? "half" : "expanded";

        settle(sheet, snap, 0, sheetOffsets(sheet)[snap]);
      }}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={(event) => release(event.pointerId, false)}
      onPointerCancel={(event) => release(event.pointerId, true)}
      onLostPointerCapture={(event) => release(event.pointerId, true)}
    >
      <span />
    </button>
  );
}
