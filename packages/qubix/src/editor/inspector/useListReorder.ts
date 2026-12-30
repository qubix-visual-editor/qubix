import { useEffect, useRef, useState, type PointerEvent } from "react";

type Preview = { from: number; before: number | null };

const DRAG_THRESHOLD_PX = 4;
const SCROLL_EDGE_PX = 32;

function insertionPoint(list: HTMLElement, x: number, y: number) {
  const bounds = list.getBoundingClientRect();

  if (x < bounds.left || x > bounds.right || y < bounds.top || y > bounds.bottom) return null;

  if (document.elementFromPoint(x, y)?.closest("[data-reorder-list]") !== list) return null;

  const rows = Array.from(list.children);
  const index = rows.findIndex((row) => {
    const rect = row.getBoundingClientRect();

    return y < rect.top + rect.height / 2;
  });

  return index < 0 ? rows.length : index;
}

function autoScrollStep(scroller: HTMLElement, y: number) {
  const { top, bottom } = scroller.getBoundingClientRect();
  const down = Math.max(0, y - bottom + SCROLL_EDGE_PX);
  const up = Math.max(0, top + SCROLL_EDGE_PX - y);
  const distance = down - up;

  return Math.sign(distance) * Math.ceil(Math.abs(distance) / 3);
}

function scrollContainer(list: HTMLElement) {
  for (let node = list.parentElement; node; node = node.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node;
  }
}

export function useListReorder(move: (from: number, to: number) => void) {
  const list = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<Preview>();
  const cancel = useRef<() => void>(undefined);

  function start(event: PointerEvent, from: number) {
    const root = list.current;

    if (!root || event.button !== 0 || !event.isPrimary || cancel.current) return;

    event.preventDefault();

    const handle = event.currentTarget;
    const { pointerId, clientX, clientY } = event;

    handle.setPointerCapture(pointerId);

    const scroller = scrollContainer(root);

    let x = clientX,
      y = clientY;
    let active = false;
    let frame = 0;
    let before: number | null = null;

    function update() {
      if (!root) return;

      const next = insertionPoint(root, x, y);

      if (next !== before) {
        before = next;
        setPreview({ from, before });
      }

      if (!scroller || before === null) return;

      const step = autoScrollStep(scroller, y);

      if (!step) return;

      const previous = scroller.scrollTop;

      scroller.scrollTop += step;

      if (previous !== scroller.scrollTop) frame = requestAnimationFrame(update);
    }

    function pointerMove(e: globalThis.PointerEvent) {
      if (e.pointerId !== pointerId) return;

      x = e.clientX;
      y = e.clientY;

      if (!active) {
        if (Math.hypot(x - clientX, y - clientY) < DRAG_THRESHOLD_PX) return;

        active = true;
        setPreview({ from, before: null });
      }

      cancelAnimationFrame(frame);
      update();
    }

    function cleanup() {
      cancelAnimationFrame(frame);
      cancel.current = undefined;
      handle.removeEventListener("lostpointercapture", cleanup);
      window.removeEventListener("pointermove", pointerMove);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      window.removeEventListener("keydown", keydown, true);
      window.removeEventListener("blur", cleanup);

      if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId);

      setPreview(undefined);
    }

    function end(e: globalThis.PointerEvent) {
      if (e.pointerId !== pointerId) return;

      cleanup();

      if (!active || e.type !== "pointerup" || !root) return;

      const slot = insertionPoint(root, e.clientX, e.clientY);

      if (slot !== null) move(from, slot > from ? slot - 1 : slot);
    }

    function keydown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;

      e.preventDefault();
      e.stopPropagation();
      cleanup();
    }

    cancel.current = cleanup;
    handle.addEventListener("lostpointercapture", cleanup);
    window.addEventListener("pointermove", pointerMove);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    window.addEventListener("keydown", keydown, true);
    window.addEventListener("blur", cleanup);
  }

  useEffect(() => () => cancel.current?.(), []);

  return { list, preview, start };
}
