import { useNodesInitialized, useReactFlow, useStore } from "@xyflow/react";
import { useUnit } from "effector-react";
import { useLayoutEffect, useRef } from "react";

import { useEditorChrome } from "../../EditorChromeContext";
import { $previewEnabled } from "../../models";

import {
  EDIT_PREVIEW_PAGE_NODE_IDS,
  getPreviewFlowFitViewPadding,
  getPreviewFlowViewportForNodes,
  isPreviewFlowViewportNear,
  PREVIEW_FLOW_DEFAULT_ZOOM,
} from "./previewFlowViewportMath";

export {
  EDIT_PREVIEW_PAGE_NODE_IDS,
  getPreviewFlowFitViewPadding,
  getPreviewFlowViewportForBlock,
  getPreviewFlowViewportForNodes,
  getPreviewFlowViewportForPage,
  isPreviewFlowViewportNear,
  PREVIEW_FLOW_DEFAULT_ZOOM,
  PREVIEW_FLOW_FIT_VIEW_PADDING,
  type PreviewFlowFitViewPadding,
} from "./previewFlowViewportMath";

export function usePreviewFlowViewport() {
  const flow = useReactFlow();
  const flowRef = useRef(flow);
  const previewEnabled = useUnit($previewEnabled);
  const { activeLeftPanel } = useEditorChrome();

  useLayoutEffect(() => {
    flowRef.current = flow;
  }, [flow]);

  const nodesInitialized = useNodesInitialized();
  const width = useStore((state) => state.width);

  useLayoutEffect(() => {
    if (!nodesInitialized || width === 0) {
      return;
    }

    let cancelled = false;
    let innerFrameId = 0;
    const frameId = requestAnimationFrame(() => {
      innerFrameId = requestAnimationFrame(() => {
        if (cancelled) {
          return;
        }

        const { getNode, getViewport, setViewport } = flowRef.current;
        const fitViewPadding = getPreviewFlowFitViewPadding(activeLeftPanel, !previewEnabled);
        const pageNodes = EDIT_PREVIEW_PAGE_NODE_IDS.map((id) => getNode(id)).filter(
          (node): node is NonNullable<typeof node> => node != null,
        );
        const viewport = getPreviewFlowViewportForNodes({
          pageNodes,
          paneWidth: width,
          zoom: PREVIEW_FLOW_DEFAULT_ZOOM,
          topPadding: fitViewPadding.top,
          leftPadding: fitViewPadding.left,
          rightPadding: fitViewPadding.right,
        });

        if (!viewport) {
          return;
        }

        if (isPreviewFlowViewportNear(getViewport(), viewport)) {
          return;
        }

        setViewport(viewport, { duration: 200 });
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(innerFrameId);
    };
    // Opening a left sidebar panel must not move the canvas — only mount, preview toggle, and resize recenter.
    // eslint-disable-next-line react-compiler/react-compiler
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodesInitialized, previewEnabled, width]);
}
