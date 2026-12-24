import { useEffect, useRef, useState, type RefObject } from "react";

const TOOLBAR_GAP = 8;
const VIEWPORT_PADDING = 8;

export type BubblePosition = {
  top: number;
  left: number;
  visible: boolean;
  /** Toolbar sits below the selection — open popovers upward. */
  openPanelsUpward: boolean;
};

function positionsEqual(a: BubblePosition | null, b: BubblePosition): boolean {
  if (!a) {
    return false;
  }

  return (
    a.top === b.top &&
    a.left === b.left &&
    a.visible === b.visible &&
    a.openPanelsUpward === b.openPanelsUpward
  );
}

type UseRichTextFormatToolbarPositionArgs = {
  active: boolean;
  getSelectionClientRect: (() => DOMRect | null) | undefined;
  leftChromeWidth: number;
  rightChromeWidth?: number;
};

type UseRichTextFormatToolbarPositionResult = {
  toolbarRef: RefObject<HTMLDivElement | null>;
  position: BubblePosition | null;
};

export function useRichTextFormatToolbarPosition({
  active,
  getSelectionClientRect,
  leftChromeWidth,
  rightChromeWidth = 0,
}: UseRichTextFormatToolbarPositionArgs): UseRichTextFormatToolbarPositionResult {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<BubblePosition | null>(null);

  // Drop stale coords when editing ends (adjust during render — not in an effect).
  if (!active && position !== null) {
    setPosition(null);
  }

  useEffect(() => {
    if (!active || !getSelectionClientRect) {
      return;
    }

    let rafId = 0;
    let cancelled = false;

    const tick = () => {
      if (cancelled) {
        return;
      }

      const selectionRect = getSelectionClientRect();
      const toolbarEl = toolbarRef.current;

      if (!selectionRect || !toolbarEl) {
        const next: BubblePosition = {
          top: 0,
          left: 0,
          visible: false,
          openPanelsUpward: false,
        };
        setPosition((prev) => (positionsEqual(prev, next) ? prev : next));
        rafId = requestAnimationFrame(tick);
        return;
      }

      const toolbarWidth = toolbarEl.offsetWidth;
      const toolbarHeight = toolbarEl.offsetHeight;
      const minLeft = leftChromeWidth + VIEWPORT_PADDING + toolbarWidth / 2;
      const maxLeft = window.innerWidth - rightChromeWidth - VIEWPORT_PADDING - toolbarWidth / 2;
      const minTop = VIEWPORT_PADDING;
      const maxTop = window.innerHeight - VIEWPORT_PADDING - toolbarHeight;

      let top = selectionRect.top - toolbarHeight - TOOLBAR_GAP;
      let openPanelsUpward = false;

      if (top < minTop) {
        top = selectionRect.bottom + TOOLBAR_GAP;
        openPanelsUpward = true;
      }

      top = Math.round(Math.max(minTop, Math.min(top, maxTop)));

      let left = selectionRect.left + selectionRect.width / 2;
      left = Math.round(Math.max(minLeft, Math.min(left, Math.max(minLeft, maxLeft))));

      const next: BubblePosition = {
        top,
        left,
        visible: true,
        openPanelsUpward,
      };
      setPosition((prev) => (positionsEqual(prev, next) ? prev : next));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [active, getSelectionClientRect, leftChromeWidth, rightChromeWidth]);

  return { toolbarRef, position };
}

export { VIEWPORT_PADDING };
