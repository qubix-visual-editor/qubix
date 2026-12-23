const TOOLBAR_GAP = 8;
const VIEWPORT_PADDING = 8;
const RECT_EPSILON = 0.5;

export type BubblePosition = {
  top: number;
  left: number;
  visible: boolean;
  openPanelsUpward: boolean;
  animate: boolean;
};

export function rectsClose(a: DOMRect | null, b: DOMRect | null): boolean {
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

export type ToolbarLayout = {
  toolbarWidth: number;
  toolbarHeight: number;
  leftChromeWidth: number;
  rightChromeWidth: number;
  viewportWidth: number;
  viewportHeight: number;
};

export function sameLayout(previous: ToolbarLayout, current: ToolbarLayout) {
  return (
    previous.toolbarWidth === current.toolbarWidth &&
    previous.toolbarHeight === current.toolbarHeight &&
    previous.leftChromeWidth === current.leftChromeWidth &&
    previous.rightChromeWidth === current.rightChromeWidth &&
    previous.viewportWidth === current.viewportWidth &&
    previous.viewportHeight === current.viewportHeight
  );
}

export function toolbarPosition(selectionRect: DOMRect, layout: ToolbarLayout): BubblePosition {
  const {
    toolbarWidth,
    toolbarHeight,
    leftChromeWidth,
    rightChromeWidth,
    viewportWidth,
    viewportHeight,
  } = layout;
  const minLeft = leftChromeWidth + VIEWPORT_PADDING + toolbarWidth / 2;
  const maxLeft = viewportWidth - rightChromeWidth - VIEWPORT_PADDING - toolbarWidth / 2;
  const minTop = VIEWPORT_PADDING;
  const maxTop = viewportHeight - VIEWPORT_PADDING - toolbarHeight;

  let top = selectionRect.top - toolbarHeight - TOOLBAR_GAP;
  let openPanelsUpward = false;

  if (top < minTop) {
    top = selectionRect.bottom + TOOLBAR_GAP;
    openPanelsUpward = true;
  }

  top = Math.round(Math.max(minTop, Math.min(top, maxTop)));

  let left = selectionRect.left + selectionRect.width / 2;

  left = Math.round(Math.max(minLeft, Math.min(left, Math.max(minLeft, maxLeft))));

  return {
    top,
    left,
    visible: true,
    openPanelsUpward,
    animate: false,
  };
}
