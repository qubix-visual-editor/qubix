import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";

import type { UseEditorOptions } from "../types";
export function usePlacement({ placement = "top-right", draggable = true }: UseEditorOptions) {
  const ref = useRef<HTMLElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number }>();
  const origin = useRef<{ x: number; y: number }>(undefined);
  function clamp(left: number, top: number) {
    const panel = ref.current!;
    return {
      left: Math.max(8, Math.min(innerWidth - panel.offsetWidth - 8, left)),
      top: Math.max(8, Math.min(innerHeight - panel.offsetHeight - 8, top)),
    };
  }
  useLayoutEffect(() => {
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
  }, []);
  const handle = draggable
    ? {
        onPointerDown(e: PointerEvent<HTMLElement>) {
          if (e.button !== 0 || (e.target as Element).closest("button")) return;

          const r = ref.current!.getBoundingClientRect();
          origin.current = { x: e.clientX - r.left, y: e.clientY - r.top };
          e.currentTarget.setPointerCapture(e.pointerId);
        },
        onPointerMove(e: PointerEvent<HTMLElement>) {
          if (!origin.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;

          setPosition(clamp(e.clientX - origin.current.x, e.clientY - origin.current.y));
        },
      }
    : {};
  return {
    ref,
    handle,
    style: position ?? (placement === "top-left" ? { left: 16, top: 16 } : { right: 16, top: 16 }),
  };
}
