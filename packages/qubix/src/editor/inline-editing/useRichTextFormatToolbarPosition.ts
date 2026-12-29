import { useEffect, useRef, useState, type RefObject } from "react";

import {
  toolbarPosition,
  rectsClose,
  sameLayout,
  type ToolbarLayout,
  type BubblePosition,
} from "./toolbar/position";

export type { BubblePosition } from "./toolbar/position";

const MOVE_DELAY_MS = 180;
const SCROLL_IDLE_MS = 120;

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

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function chromeInsets(toolbar: Element) {
  const panel = toolbar
    .closest("[data-qubix-embedded-ui]")
    ?.querySelector<HTMLElement>("[data-panel]");

  if (!panel || panel.hasAttribute("data-phone")) {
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

function measureToolbar(toolbar: HTMLElement): ToolbarLayout {
  const insets = chromeInsets(toolbar);

  return {
    toolbarWidth: toolbar.offsetWidth,
    toolbarHeight: toolbar.offsetHeight,
    leftChromeWidth: insets.left,
    rightChromeWidth: insets.right,
    viewportWidth: window.innerWidth,
    viewportHeight:
      toolbar
        .closest("[data-qubix-embedded-ui]")
        ?.querySelector("[data-panel][data-phone]")
        ?.getBoundingClientRect().top ?? window.innerHeight,
  };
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

  useEffect(() => {
    if (!active || !getSelectionClientRect) {
      return;
    }

    let rafId = 0;
    let scrollUntil = 0;
    let moveAt: number | undefined;
    let previous: { selection: DOMRect; layout: ToolbarLayout } | undefined;
    let current: BubblePosition | null = null;

    function commit(next: BubblePosition) {
      if (positionsEqual(current, next)) return;

      current = next;
      setPosition(next);
    }

    const onScroll = () => {
      scrollUntil = performance.now() + SCROLL_IDLE_MS;
    };

    window.addEventListener("scroll", onScroll, true);

    function updatePosition(now: number, selection: DOMRect | null, toolbar: HTMLElement | null) {
      if (!selection || !toolbar) {
        previous = undefined;
        moveAt = undefined;
        commit({ top: 0, left: 0, visible: false, openPanelsUpward: false, animate: false });
        return;
      }

      const layout = measureToolbar(toolbar);
      const next = toolbarPosition(selection, layout);
      const layoutChanged = !previous || !sameLayout(previous.layout, layout);
      const selectionMoved = !rectsClose(previous?.selection ?? null, selection);

      previous = { selection, layout };

      if (
        current?.visible &&
        current.top === next.top &&
        current.left === next.left &&
        current.openPanelsUpward === next.openPanelsUpward
      ) {
        moveAt = undefined;
        return;
      }

      if (!current?.visible || now < scrollUntil || layoutChanged || prefersReducedMotion()) {
        moveAt = undefined;
        commit(next);
        return;
      }

      if (selectionMoved) moveAt = now + MOVE_DELAY_MS;

      if (moveAt === undefined) {
        commit(next);
        return;
      }

      if (now < moveAt) return;

      // Enable the CSS transition one frame before changing coordinates.
      if (!current.animate) {
        commit({ ...current, animate: true });
        return;
      }

      moveAt = undefined;
      commit({ ...next, animate: true });
    }

    const tick = (now: number) => {
      updatePosition(now, getSelectionClientRect(), toolbarRef.current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [active, getSelectionClientRect]);

  return { toolbarRef, position: active ? position : null };
}
