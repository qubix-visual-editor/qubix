import { useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";

import type { UseEditorOptions } from "../types";

const dragThreshold = 5;

export function usePlacement(
  { placement = "top-right", draggable = true }: UseEditorOptions,
  phone: boolean,
) {
  const ref = useRef<HTMLElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number }>();
  const origin = useRef<{ pointerId: number; x: number; y: number; left: number; top: number }>(
    undefined,
  );
  const dragged = useRef(false);

  function clamp(left: number, top: number) {
    const panel = ref.current!;

    return {
      left: Math.max(8, Math.min(innerWidth - panel.offsetWidth - 8, left)),
      top: Math.max(8, Math.min(innerHeight - panel.offsetHeight - 8, top)),
    };
  }

  const handle = draggable
    ? {
        onPointerDown(e: PointerEvent<HTMLElement>) {
          if (e.button !== 0 || !e.isPrimary) return;

          dragged.current = false;

          const { left, top } = ref.current!.getBoundingClientRect();

          origin.current = { pointerId: e.pointerId, x: e.clientX, y: e.clientY, left, top };

          // Keep the click on the original button when the pointer barely moves.
          const target = (e.target as Element).closest("button") ?? e.currentTarget;

          target.setPointerCapture(e.pointerId);
        },
        onPointerMove(e: PointerEvent<HTMLElement>) {
          const start = origin.current;

          if (!start || start.pointerId !== e.pointerId) return;

          const dx = e.clientX - start.x;
          const dy = e.clientY - start.y;

          if (!dragged.current && Math.hypot(dx, dy) < dragThreshold) return;

          dragged.current = true;
          setPosition(clamp(start.left + dx, start.top + dy));
        },
        onLostPointerCapture(e: PointerEvent<HTMLElement>) {
          if (origin.current?.pointerId === e.pointerId) origin.current = undefined;
        },
        onClickCapture(e: MouseEvent<HTMLElement>) {
          if (!dragged.current || e.detail === 0) return;

          e.preventDefault();
          e.stopPropagation();
        },
      }
    : {};

  useLayoutEffect(() => {
    if (phone) return;

    function fit() {
      if (ref.current) setPosition((p) => p && clamp(p.left, p.top));
    }

    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);

    if (ref.current) observer?.observe(ref.current);

    window.addEventListener("resize", fit);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [phone]);

  return {
    ref,
    handle,
    style: position ?? (placement === "top-left" ? { left: 16, top: 16 } : { right: 16, top: 16 }),
  };
}
