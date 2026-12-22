import { useEffect, useRef, useState, type RefObject } from "react";

const TOOLBAR_GAP = 8;
const VIEWPORT_PADDING = 8;
const MOVE_DELAY_MS = 180;
const SCROLL_IDLE_MS = 120;
const RECT_EPSILON = 0.5;

export type BubblePosition = {
  top: number;
  left: number;
  visible: boolean;
  openPanelsUpward: boolean;
  animate: boolean;
};

function positionsEqual(a: BubblePosition | null, b: BubblePosition): boolean {
  if (!a) {
    return false;
  }

  return (
    a.top === b.top &&
    a.left === b.left &&
    a.visible === b.visible &&
    a.openPanelsUpward === b.openPanelsUpward &&
    a.animate === b.animate
  );
}

function rectsClose(a: DOMRect | null, b: DOMRect | null): boolean {
  if (!a || !b) {
    return a === b;
  }

  return (
    Math.abs(a.top - b.top) < RECT_EPSILON &&
    Math.abs(a.left - b.left) < RECT_EPSILON &&
    Math.abs(a.right - b.right) < RECT_EPSILON &&
    Math.abs(a.bottom - b.bottom) < RECT_EPSILON
  );
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function chromeInsets(toolbar: Element) {
  const panel = toolbar
    .closest("[data-qubix-embedded-ui]")
    ?.querySelector<HTMLElement>("[data-panel]");
  if (!panel) {
    return { left: 0, right: 0 };
  }

  const rect = panel.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return { left: 0, right: 0 };
  }

  const mid = window.innerWidth / 2;
  if (rect.left + rect.width / 2 >= mid) {
    return { left: 0, right: Math.max(0, window.innerWidth - rect.left) };
  }

  return { left: Math.max(0, rect.right), right: 0 };
}

type UseRichTextFormatToolbarPositionArgs = {
  active: boolean;
  getSelectionClientRect: (() => DOMRect | null) | undefined;
};

export function useRichTextFormatToolbarPosition({
  active,
  getSelectionClientRect,
}: UseRichTextFormatToolbarPositionArgs): {
  toolbarRef: RefObject<HTMLDivElement | null>;
  position: BubblePosition | null;
} {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<BubblePosition | null>(null);
  const positionRef = useRef(position);

  useEffect(() => {
    positionRef.current = position;
  }, [position]);

  useEffect(() => {
    if (!active || !getSelectionClientRect) {
      return;
    }

    let rafId = 0;
    let cancelled = false;
    let delayTimer = 0;
    let scrollIdleTimer = 0;
    let animateFrame = 0;
    let scrolling = false;
    let hasShown = false;
    let lastSelectionRect: DOMRect | null = null;
    let lastToolbarWidth = 0;
    let lastToolbarHeight = 0;
    let lastLeftChrome = Number.NaN;
    let lastRightChrome = Number.NaN;
    let lastViewportWidth = 0;
    let lastViewportHeight = 0;
    let pending: BubblePosition | null = null;

    const commit = (next: BubblePosition) => {
      positionRef.current = next;
      setPosition((prev) => (positionsEqual(prev, next) ? prev : next));
    };

    const clearDelay = () => {
      if (delayTimer) {
        window.clearTimeout(delayTimer);
        delayTimer = 0;
      }
      if (animateFrame) {
        cancelAnimationFrame(animateFrame);
        animateFrame = 0;
      }
      pending = null;
    };

    const snap = (next: BubblePosition) => {
      clearDelay();
      commit({ ...next, animate: false });
    };

    const scheduleAnimatedMove = (next: BubblePosition) => {
      pending = next;

      if (animateFrame) {
        return;
      }

      if (delayTimer) {
        window.clearTimeout(delayTimer);
      }

      delayTimer = window.setTimeout(() => {
        delayTimer = 0;
        const target = pending;
        pending = null;
        if (!target || cancelled) {
          return;
        }

        const current = positionRef.current;
        if (!current?.visible) {
          commit({ ...target, animate: false });
          return;
        }

        commit({ ...current, animate: true });
        animateFrame = requestAnimationFrame(() => {
          animateFrame = 0;
          if (cancelled) {
            return;
          }
          const latest = pending ?? target;
          pending = null;
          commit({ ...latest, animate: true });
        });
      }, MOVE_DELAY_MS);
    };

    const onScroll = () => {
      scrolling = true;
      window.clearTimeout(scrollIdleTimer);
      scrollIdleTimer = window.setTimeout(() => {
        scrolling = false;
      }, SCROLL_IDLE_MS);
    };

    window.addEventListener("scroll", onScroll, true);

    const tick = () => {
      if (cancelled) {
        return;
      }

      const selectionRect = getSelectionClientRect();
      const toolbarEl = toolbarRef.current;

      if (!selectionRect || !toolbarEl) {
        hasShown = false;
        lastSelectionRect = null;
        snap({
          top: 0,
          left: 0,
          visible: false,
          openPanelsUpward: false,
          animate: false,
        });
        rafId = requestAnimationFrame(tick);
        return;
      }

      const { left: leftChromeWidth, right: rightChromeWidth } = chromeInsets(toolbarEl);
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
        animate: false,
      };

      const selectionMoved = !rectsClose(lastSelectionRect, selectionRect);
      const layoutChanged =
        toolbarWidth !== lastToolbarWidth ||
        toolbarHeight !== lastToolbarHeight ||
        leftChromeWidth !== lastLeftChrome ||
        rightChromeWidth !== lastRightChrome ||
        window.innerWidth !== lastViewportWidth ||
        window.innerHeight !== lastViewportHeight;

      lastSelectionRect = selectionRect;
      lastToolbarWidth = toolbarWidth;
      lastToolbarHeight = toolbarHeight;
      lastLeftChrome = leftChromeWidth;
      lastRightChrome = rightChromeWidth;
      lastViewportWidth = window.innerWidth;
      lastViewportHeight = window.innerHeight;

      const current = positionRef.current;
      const alreadyThere =
        Boolean(current?.visible) &&
        current?.top === next.top &&
        current?.left === next.left &&
        current?.openPanelsUpward === next.openPanelsUpward;

      if (alreadyThere) {
        if (delayTimer || pending) {
          clearDelay();
        }
        hasShown = true;
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (!hasShown || !current?.visible || scrolling || layoutChanged || prefersReducedMotion()) {
        hasShown = true;
        snap(next);
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (animateFrame) {
        pending = next;
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (selectionMoved || delayTimer) {
        if (delayTimer) {
          pending = next;
          if (selectionMoved) {
            scheduleAnimatedMove(next);
          }
        } else {
          scheduleAnimatedMove(next);
        }
        rafId = requestAnimationFrame(tick);
        return;
      }

      snap(next);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      clearDelay();
      window.clearTimeout(scrollIdleTimer);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [active, getSelectionClientRect]);

  return { toolbarRef, position: active ? position : null };
}
