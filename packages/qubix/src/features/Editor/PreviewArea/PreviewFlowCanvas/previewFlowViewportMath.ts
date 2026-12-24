import {
  getEditorLeftChromeWidth,
  getEditorRightChromeWidth,
  type LeftSidebarPanelKey,
} from "../../layoutConstants";
import {
  EDITOR_FLOATING_TOOLBAR_BOTTOM_OFFSET,
  EDITOR_FLOATING_TOOLBAR_TOP_OFFSET,
} from "../../styles";

export type PreviewFlowFitViewPadding = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export function getPreviewFlowFitViewPadding(
  activeLeftPanel: LeftSidebarPanelKey = "layers",
  chromeVisible = true,
): PreviewFlowFitViewPadding {
  const rightChromeWidth = chromeVisible ? getEditorRightChromeWidth() : 0;

  return {
    top: EDITOR_FLOATING_TOOLBAR_TOP_OFFSET + 16,
    right: rightChromeWidth > 0 ? rightChromeWidth + 16 : 32,
    bottom: EDITOR_FLOATING_TOOLBAR_BOTTOM_OFFSET + 16,
    left: getEditorLeftChromeWidth(activeLeftPanel, chromeVisible) + 16,
  };
}

/** Default padding assumes left + right chrome while editing. */
export const PREVIEW_FLOW_FIT_VIEW_PADDING = getPreviewFlowFitViewPadding();

export const PREVIEW_FLOW_DEFAULT_ZOOM = 1;

export const EDIT_PREVIEW_PAGE_NODE_IDS = ["page-desktop", "page-mobile"] as const;

const VIEWPORT_EPSILON = 0.5;

type PreviewPageNodeLike = {
  position: { x: number; y: number };
  measured?: { width?: number; height?: number };
  width?: number;
  height?: number;
};

function getVisibleCenterX({
  paneWidth,
  leftPadding,
  rightPadding,
}: {
  paneWidth: number;
  leftPadding: number;
  rightPadding: number;
}): number {
  return leftPadding + (paneWidth - leftPadding - rightPadding) / 2;
}

export function getPreviewFlowViewportForPage({
  pageNode,
  paneWidth,
  zoom,
  topPadding = PREVIEW_FLOW_FIT_VIEW_PADDING.top,
  leftPadding = PREVIEW_FLOW_FIT_VIEW_PADDING.left,
  rightPadding = PREVIEW_FLOW_FIT_VIEW_PADDING.right,
}: {
  pageNode: PreviewPageNodeLike | undefined;
  paneWidth: number;
  zoom: number;
  topPadding?: number;
  leftPadding?: number;
  rightPadding?: number;
}): { x: number; y: number; zoom: number } | null {
  if (!pageNode || paneWidth === 0) {
    return null;
  }

  const width = pageNode.measured?.width ?? pageNode.width;
  const height = pageNode.measured?.height ?? pageNode.height;

  if (!width || !height) {
    return null;
  }

  const topCenterX = pageNode.position.x + width / 2;
  const topY = pageNode.position.y;

  return {
    x: getVisibleCenterX({ paneWidth, leftPadding, rightPadding }) - topCenterX * zoom,
    y: topPadding - topY * zoom,
    zoom,
  };
}

export function getPreviewFlowViewportForNodes({
  pageNodes,
  paneWidth,
  zoom,
  topPadding = PREVIEW_FLOW_FIT_VIEW_PADDING.top,
  leftPadding = PREVIEW_FLOW_FIT_VIEW_PADDING.left,
  rightPadding = PREVIEW_FLOW_FIT_VIEW_PADDING.right,
}: {
  pageNodes: PreviewPageNodeLike[];
  paneWidth: number;
  zoom: number;
  topPadding?: number;
  leftPadding?: number;
  rightPadding?: number;
}): { x: number; y: number; zoom: number } | null {
  if (paneWidth === 0 || pageNodes.length === 0) {
    return null;
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;

  for (const pageNode of pageNodes) {
    const width = pageNode.measured?.width ?? pageNode.width;
    const height = pageNode.measured?.height ?? pageNode.height;

    if (!width || !height) {
      continue;
    }

    minX = Math.min(minX, pageNode.position.x);
    maxX = Math.max(maxX, pageNode.position.x + width);
    minY = Math.min(minY, pageNode.position.y);
  }

  if (minX === Infinity) {
    return null;
  }

  const groupCenterX = (minX + maxX) / 2;
  const topY = minY;

  return {
    x: getVisibleCenterX({ paneWidth, leftPadding, rightPadding }) - groupCenterX * zoom,
    y: topPadding - topY * zoom,
    zoom,
  };
}

type PreviewFlowViewport = {
  x: number;
  y: number;
  zoom: number;
};

type PreviewFlowRectLike = {
  top: number;
  left: number;
  width: number;
  height: number;
};

export function getPreviewFlowViewportForBlock({
  blockRect,
  paneRect,
  currentViewport,
  padding = PREVIEW_FLOW_FIT_VIEW_PADDING,
}: {
  blockRect: PreviewFlowRectLike | undefined;
  paneRect: PreviewFlowRectLike | undefined;
  currentViewport: PreviewFlowViewport;
  padding?: PreviewFlowFitViewPadding;
}): PreviewFlowViewport | null {
  if (!blockRect || !paneRect || blockRect.width === 0 || blockRect.height === 0) {
    return null;
  }

  const visibleTop = paneRect.top + padding.top;
  const visibleBottom = paneRect.top + paneRect.height - padding.bottom;
  const visibleLeft = paneRect.left + padding.left;
  const visibleRight = paneRect.left + paneRect.width - padding.right;

  const targetCenterX = (visibleLeft + visibleRight) / 2;
  const targetCenterY = (visibleTop + visibleBottom) / 2;
  const blockCenterX = blockRect.left + blockRect.width / 2;
  const blockCenterY = blockRect.top + blockRect.height / 2;

  const { x, y, zoom } = currentViewport;

  return {
    x: x + (targetCenterX - blockCenterX),
    y: y + (targetCenterY - blockCenterY),
    zoom,
  };
}

export function isPreviewFlowViewportNear(
  current: { x: number; y: number; zoom: number },
  target: { x: number; y: number; zoom: number },
): boolean {
  return (
    Math.abs(current.x - target.x) < VIEWPORT_EPSILON &&
    Math.abs(current.y - target.y) < VIEWPORT_EPSILON &&
    Math.abs(current.zoom - target.zoom) < 0.001
  );
}
