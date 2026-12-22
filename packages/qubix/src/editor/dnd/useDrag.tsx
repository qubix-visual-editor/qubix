import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type CSSProperties,
} from "react";

import { applyDrop, positionFor } from "./drop";
import { createDropGap } from "./dropGap";
import { hitTest, type DropHit } from "./geometry";

import styles from "./drag.module.css";

import type { EditorDragItem } from "../../document/layerDnDTypes";
import type { Session } from "../api/useSession";

type Preview = { left: number; top: number; label: string; hint?: string; marker?: CSSProperties };
export type StartDrag = (event: ReactPointerEvent, item: EditorDragItem, label: string) => void;
export function useDrag(session: Session) {
  const [preview, setPreview] = useState<Preview>();
  const latest = useRef({ session });
  useLayoutEffect(() => {
    latest.current = { session };
  });
  const cancel = useRef<() => void>(undefined);
  useEffect(() => () => cancel.current?.(), []);
  const start: StartDrag = (event, item, label) => {
    if (event.button !== 0 || !event.isPrimary) return;
    cancel.current?.();
    const { clientX, clientY, pointerId } = event;
    let x = clientX,
      y = clientY,
      dragging = false,
      frame = 0;
    const controller = new AbortController();
    const options = { signal: controller.signal, capture: true };
    const gap = createDropGap(label);
    let shown: { x: number; y: number; hit: DropHit | undefined } | undefined;
    const resolve = () => {
      const { environment } = latest.current.session;
      const hit = gap.underPointer(document.elementFromPoint(x, y)) ?? hitTest(environment, x, y);
      if (hit && positionFor(environment.pageConfig, item, hit.position)) return hit;
    };
    const paint = () => {
      const el = document.elementFromPoint(x, y);
      const { scope } = latest.current.session.environment;
      const area = el?.closest<HTMLElement>(
        `[data-qubix-embedded-ui="${CSS.escape(scope)}"] [data-layer-scroll]`,
      );
      const box = area?.getBoundingClientRect();
      const delta = y < (box?.top ?? 0) + 32 ? -10 : y > (box?.bottom ?? innerHeight) - 32 ? 10 : 0;
      if (delta) (area ?? window).scrollBy(0, delta);
      const hit = resolve();
      shown = { x, y, hit };
      const above = y > 76 && (hit?.position.side !== "before" || y + 90 > innerHeight);
      const left =
        box && box.left > 234 ? box.left - 234 : Math.max(4, Math.min(innerWidth - 228, x + 14));
      setPreview({
        left,
        top: above ? y - 74 : y + 20,
        label,
        hint: hit?.hint,
        marker: gap.show(hit),
      });
      frame = delta ? requestAnimationFrame(paint) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      x = e.clientX;
      y = e.clientY;
      if (!dragging && Math.hypot(x - clientX, y - clientY) < 5) return;
      dragging = true;
      e.preventDefault();
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const stop = () => {
      controller.abort();
      gap.clear();
      cancelAnimationFrame(frame);
      cancel.current = undefined;
      if (dragging) {
        setPreview(undefined);
        const block = (e: MouseEvent) => {
          e.preventDefault();
          e.stopImmediatePropagation();
        };
        window.addEventListener("click", block, { capture: true, once: true });
        setTimeout(() => window.removeEventListener("click", block, true), 0);
      }
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      x = e.clientX;
      y = e.clientY;
      // The gap itself changes layout. Commit the position the user actually saw.
      const hit = dragging && (shown?.x === x && shown.y === y ? shown.hit : resolve());
      stop();
      if (!hit) return;
      const {
        session: { environment, commit },
      } = latest.current;
      const result = applyDrop(environment.pageConfig, item, hit.position, (type) =>
        environment.createBlock(type),
      );
      if (result && commit(result.next)) {
        if (item.type === "layer") latest.current.session.selectIds(item.ids, item.id);
        else latest.current.session.selectBlock(result.id);
      }
    };
    cancel.current = stop;
    const refresh = () => {
      if (dragging && !frame) frame = requestAnimationFrame(paint);
    };
    window.addEventListener("scroll", refresh, options);
    window.addEventListener("resize", refresh, options);
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerup", up, options);
    window.addEventListener("pointercancel", stop, options);
    // A catalog button blurs when the tree replaces it. Only window blur cancels the drag.
    window.addEventListener("blur", stop, { signal: controller.signal });
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          stop();
        }
      },
      options,
    );
  };
  return {
    start,
    dragging: !!preview,
    overlay: preview && (
      <>
        {preview.marker && <div style={{ position: "fixed", zIndex: 5, ...preview.marker }} />}
        <div
          className={styles.ghost}
          style={{
            left: preview.left,
            top: preview.top,
          }}
        >
          <span>{preview.label}</span>
          {preview.hint && <small>{preview.hint}</small>}
        </div>
      </>
    ),
  };
}
