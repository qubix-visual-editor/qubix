import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  PREVIEW_FLOW_DEFAULT_ZOOM,
  PREVIEW_FLOW_FIT_VIEW_PADDING,
  getPreviewFlowFitViewPadding,
  getPreviewFlowViewportForBlock,
  getPreviewFlowViewportForNodes,
  getPreviewFlowViewportForPage,
  isPreviewFlowViewportNear,
  usePreviewFlowViewport,
} from "./usePreviewFlowViewport";

import type { LeftSidebarPanelKey } from "../../layoutConstants";

const setViewport = vi.fn();
const getViewport = vi.fn();
const getNode = vi.fn();
const useNodesInitialized = vi.fn();
const useStore = vi.fn();
const useEditorChrome = vi.fn((): { activeLeftPanel: LeftSidebarPanelKey } => ({
  activeLeftPanel: "layers",
}));
const useUnit = vi.fn(() => false);

vi.mock("@xyflow/react", () => ({
  useReactFlow: () => ({ getNode, getViewport, setViewport }),
  useNodesInitialized: () => useNodesInitialized(),
  useStore: (selector: (state: { width: number }) => unknown) => useStore(selector),
}));

vi.mock("effector-react", () => ({
  useUnit: () => useUnit(),
}));

vi.mock("../../EditorChromeContext", () => ({
  useEditorChrome: () => useEditorChrome(),
}));

/** Horizontal center of the pane after left/right chrome padding. */
const VISIBLE_CENTER_X = (paneWidth: number) =>
  PREVIEW_FLOW_FIT_VIEW_PADDING.left +
  (paneWidth - PREVIEW_FLOW_FIT_VIEW_PADDING.left - PREVIEW_FLOW_FIT_VIEW_PADDING.right) / 2;

const desktopPageNode = {
  position: { x: 0, y: 0 },
  measured: { width: 1200, height: 800 },
};

const mobilePageNode = {
  position: { x: 1248, y: 0 },
  measured: { width: 375, height: 800 },
};

const paneRect = {
  top: 0,
  left: 0,
  width: 1600,
  height: 900,
};

const currentViewport = { x: 100, y: 50, zoom: 1.5 };

describe("getPreviewFlowViewportForBlock", () => {
  it("centers a block below the visible area by decreasing viewport y", () => {
    const blockRect = {
      top: 800,
      left: 700,
      width: 200,
      height: 100,
    };

    const viewport = getPreviewFlowViewportForBlock({
      blockRect,
      paneRect,
      currentViewport,
    });

    expect(viewport).not.toBeNull();
    expect(viewport!.zoom).toBe(1.5);
    expect(viewport!.y).toBeLessThan(currentViewport.y);
  });

  it("centers a block left of the visible area by increasing viewport x", () => {
    const blockRect = {
      top: 400,
      left: 50,
      width: 200,
      height: 100,
    };

    const viewport = getPreviewFlowViewportForBlock({
      blockRect,
      paneRect,
      currentViewport,
    });

    expect(viewport).not.toBeNull();
    expect(viewport!.zoom).toBe(1.5);
    expect(viewport!.x).toBeGreaterThan(currentViewport.x);
  });

  it("returns nearly unchanged viewport when the block is already centered", () => {
    const visibleTop = paneRect.top + PREVIEW_FLOW_FIT_VIEW_PADDING.top;
    const visibleBottom = paneRect.top + paneRect.height - PREVIEW_FLOW_FIT_VIEW_PADDING.bottom;
    const visibleLeft = paneRect.left + PREVIEW_FLOW_FIT_VIEW_PADDING.left;
    const visibleRight = paneRect.left + paneRect.width - PREVIEW_FLOW_FIT_VIEW_PADDING.right;
    const targetCenterX = (visibleLeft + visibleRight) / 2;
    const targetCenterY = (visibleTop + visibleBottom) / 2;

    const blockRect = {
      top: targetCenterY - 50,
      left: targetCenterX - 100,
      width: 200,
      height: 100,
    };

    const viewport = getPreviewFlowViewportForBlock({
      blockRect,
      paneRect,
      currentViewport,
    });

    expect(viewport).toEqual(currentViewport);
  });

  it("returns null when block dimensions are zero", () => {
    expect(
      getPreviewFlowViewportForBlock({
        blockRect: { top: 100, left: 100, width: 0, height: 0 },
        paneRect,
        currentViewport,
      }),
    ).toBeNull();
  });

  it("returns null when block or pane rect is missing", () => {
    expect(
      getPreviewFlowViewportForBlock({
        blockRect: undefined,
        paneRect,
        currentViewport,
      }),
    ).toBeNull();

    expect(
      getPreviewFlowViewportForBlock({
        blockRect: { top: 100, left: 100, width: 200, height: 100 },
        paneRect: undefined,
        currentViewport,
      }),
    ).toBeNull();
  });
});

describe("getPreviewFlowViewportForPage", () => {
  it("horizontally centers the page and aligns its top edge below the toolbar padding", () => {
    expect(
      getPreviewFlowViewportForPage({
        pageNode: desktopPageNode,
        paneWidth: 1600,
        zoom: 1,
      }),
    ).toEqual({
      x: VISIBLE_CENTER_X(1600) - 600,
      y: PREVIEW_FLOW_FIT_VIEW_PADDING.top,
      zoom: 1,
    });
  });

  it("returns null when dimensions are missing", () => {
    expect(
      getPreviewFlowViewportForPage({
        pageNode: { position: { x: 0, y: 0 } },
        paneWidth: 1600,
        zoom: 1,
      }),
    ).toBeNull();
  });
});

describe("getPreviewFlowFitViewPadding", () => {
  it("reserves both side chromes while editing", () => {
    expect(getPreviewFlowFitViewPadding()).toEqual(PREVIEW_FLOW_FIT_VIEW_PADDING);
  });

  it("uses minimal horizontal padding when chrome is hidden", () => {
    expect(getPreviewFlowFitViewPadding("layers", false)).toMatchObject({
      left: 16,
      right: 32,
    });
  });
});

describe("getPreviewFlowViewportForNodes", () => {
  it("horizontally centers the group of preview nodes", () => {
    const groupCenterX = (0 + 1248 + 375) / 2;

    expect(
      getPreviewFlowViewportForNodes({
        pageNodes: [desktopPageNode, mobilePageNode],
        paneWidth: 2000,
        zoom: 1,
      }),
    ).toEqual({
      x: VISIBLE_CENTER_X(2000) - groupCenterX,
      y: PREVIEW_FLOW_FIT_VIEW_PADDING.top,
      zoom: 1,
    });
  });

  it("returns null when no nodes have dimensions", () => {
    expect(
      getPreviewFlowViewportForNodes({
        pageNodes: [{ position: { x: 0, y: 0 } }],
        paneWidth: 1600,
        zoom: 1,
      }),
    ).toBeNull();
  });
});

describe("isPreviewFlowViewportNear", () => {
  it("returns true for matching viewports", () => {
    expect(
      isPreviewFlowViewportNear(
        { x: 200, y: PREVIEW_FLOW_FIT_VIEW_PADDING.top, zoom: 1 },
        { x: 200.2, y: PREVIEW_FLOW_FIT_VIEW_PADDING.top + 0.2, zoom: 1 },
      ),
    ).toBe(true);
  });
});

describe("usePreviewFlowViewport", () => {
  afterEach(() => {
    setViewport.mockClear();
    getViewport.mockReset();
    getNode.mockReset();
    useNodesInitialized.mockReset();
    useStore.mockReset();
    useEditorChrome.mockReset();
    useUnit.mockReset();
    useEditorChrome.mockReturnValue({ activeLeftPanel: "layers" });
    useUnit.mockReturnValue(false);
  });

  it("positions both preview nodes at 100% zoom when nodes are initialized", async () => {
    const groupCenterX = (0 + 1248 + 375) / 2;

    useNodesInitialized.mockReturnValue(true);
    useStore.mockImplementation((selector) => selector({ width: 2000 }));
    getViewport.mockReturnValue({ x: 0, y: 0, zoom: 0.5 });
    getNode.mockImplementation((id: string) => {
      if (id === "page-desktop") {
        return desktopPageNode;
      }

      if (id === "page-mobile") {
        return mobilePageNode;
      }

      return null;
    });

    renderHook(() => usePreviewFlowViewport());

    await waitFor(() => {
      expect(setViewport).toHaveBeenCalledWith(
        {
          x: VISIBLE_CENTER_X(2000) - groupCenterX,
          y: PREVIEW_FLOW_FIT_VIEW_PADDING.top,
          zoom: PREVIEW_FLOW_DEFAULT_ZOOM,
        },
        { duration: 200 },
      );
    });
  });

  it("uses preview padding when chrome is hidden in preview mode", async () => {
    const groupCenterX = (0 + 1248 + 375) / 2;

    useNodesInitialized.mockReturnValue(true);
    useStore.mockImplementation((selector) => selector({ width: 2000 }));
    useUnit.mockReturnValue(true);
    getViewport.mockReturnValue({ x: 0, y: 0, zoom: 0.5 });
    getNode.mockImplementation((id: string) => {
      if (id === "page-desktop") {
        return desktopPageNode;
      }

      if (id === "page-mobile") {
        return mobilePageNode;
      }

      return null;
    });

    const previewPadding = getPreviewFlowFitViewPadding("layers", false);
    const visibleCenterX =
      previewPadding.left + (2000 - previewPadding.left - previewPadding.right) / 2;

    renderHook(() => usePreviewFlowViewport());

    await waitFor(() => {
      expect(setViewport).toHaveBeenCalledWith(
        {
          x: visibleCenterX - groupCenterX,
          y: previewPadding.top,
          zoom: PREVIEW_FLOW_DEFAULT_ZOOM,
        },
        { duration: 200 },
      );
    });
  });

  it("does not update viewport before nodes are initialized", () => {
    useNodesInitialized.mockReturnValue(false);
    useStore.mockImplementation((selector) => selector({ width: 1600 }));

    renderHook(() => usePreviewFlowViewport());

    expect(setViewport).not.toHaveBeenCalled();
  });

  it("does not update viewport when page dimensions are unavailable", async () => {
    useNodesInitialized.mockReturnValue(true);
    useStore.mockImplementation((selector) => selector({ width: 1600 }));
    getNode.mockReturnValue({ position: { x: 0, y: 0 } });

    renderHook(() => usePreviewFlowViewport());

    await waitFor(() => {
      expect(getNode).toHaveBeenCalledWith("page-desktop");
    });

    expect(setViewport).not.toHaveBeenCalled();
  });

  it("does not recenter when the left sidebar panel toggles", async () => {
    const groupCenterX = (0 + 1248 + 375) / 2;

    useNodesInitialized.mockReturnValue(true);
    useStore.mockImplementation((selector) => selector({ width: 2000 }));
    useEditorChrome.mockReturnValue({ activeLeftPanel: "layers" });
    getViewport.mockReturnValue({ x: 0, y: 0, zoom: 0.5 });
    getNode.mockImplementation((id: string) => {
      if (id === "page-desktop") {
        return desktopPageNode;
      }

      if (id === "page-mobile") {
        return mobilePageNode;
      }

      return null;
    });

    const { rerender } = renderHook(() => usePreviewFlowViewport());

    await waitFor(() => {
      expect(setViewport).toHaveBeenCalledWith(
        {
          x: VISIBLE_CENTER_X(2000) - groupCenterX,
          y: PREVIEW_FLOW_FIT_VIEW_PADDING.top,
          zoom: PREVIEW_FLOW_DEFAULT_ZOOM,
        },
        { duration: 200 },
      );
    });

    setViewport.mockClear();
    useEditorChrome.mockReturnValue({ activeLeftPanel: "config" });
    rerender();

    await waitFor(() => {
      expect(getNode).toHaveBeenCalledWith("page-desktop");
    });

    expect(setViewport).not.toHaveBeenCalled();
  });

  it("does not call setViewport when the current viewport already matches the target", async () => {
    const groupCenterX = (0 + 1248 + 375) / 2;

    useNodesInitialized.mockReturnValue(true);
    useStore.mockImplementation((selector) => selector({ width: 2000 }));
    getViewport.mockReturnValue({
      x: VISIBLE_CENTER_X(2000) - groupCenterX,
      y: PREVIEW_FLOW_FIT_VIEW_PADDING.top,
      zoom: PREVIEW_FLOW_DEFAULT_ZOOM,
    });
    getNode.mockImplementation((id: string) => {
      if (id === "page-desktop") {
        return desktopPageNode;
      }

      if (id === "page-mobile") {
        return mobilePageNode;
      }

      return null;
    });

    renderHook(() => usePreviewFlowViewport());

    await waitFor(() => {
      expect(getNode).toHaveBeenCalledWith("page-desktop");
    });

    expect(setViewport).not.toHaveBeenCalled();
  });
});
