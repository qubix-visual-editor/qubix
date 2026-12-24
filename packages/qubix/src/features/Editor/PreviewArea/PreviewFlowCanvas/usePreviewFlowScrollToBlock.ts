import { useReactFlow, useStore } from "@xyflow/react";
import { useUnit } from "effector-react";
import { useEffect } from "react";

import { PREVIEW_DEVICE_ATTR } from "@/integration/qubixViewport";

import { useEditorChrome } from "../../EditorChromeContext";
import { $previewEnabled } from "../../models";

import { usePreviewScrollRequest } from "./PreviewScrollRequestContext";
import {
  getPreviewFlowFitViewPadding,
  getPreviewFlowViewportForBlock,
  getPreviewFlowViewportForPage,
} from "./usePreviewFlowViewport";

export function usePreviewFlowScrollToBlock() {
  const { scrollRequest } = usePreviewScrollRequest();
  const { getNode, getViewport, setViewport } = useReactFlow();
  const paneWidth = useStore((state) => state.width);
  const previewEnabled = useUnit($previewEnabled);
  const { activeLeftPanel } = useEditorChrome();

  useEffect(() => {
    if (!scrollRequest) {
      return;
    }

    const { mode, blockId } = scrollRequest;
    const fitViewPadding = getPreviewFlowFitViewPadding(activeLeftPanel, !previewEnabled);
    let cancelled = false;
    let innerFrameId = 0;

    const frameId = requestAnimationFrame(() => {
      innerFrameId = requestAnimationFrame(() => {
        if (cancelled) {
          return;
        }

        const blockElement = document.querySelector<HTMLElement>(
          `[data-preview-area] [${PREVIEW_DEVICE_ATTR}="${mode}"] [data-qubix-node-id="${blockId}"]`,
        );
        const paneElement = document.querySelector<HTMLElement>(
          "[data-preview-area] .react-flow__pane",
        );

        const currentViewport = getViewport();
        const viewport =
          getPreviewFlowViewportForBlock({
            blockRect: blockElement?.getBoundingClientRect(),
            paneRect: paneElement?.getBoundingClientRect(),
            currentViewport,
            padding: fitViewPadding,
          }) ??
          getPreviewFlowViewportForPage({
            pageNode: getNode(`page-${mode}`),
            paneWidth,
            zoom: currentViewport.zoom,
            topPadding: fitViewPadding.top,
            leftPadding: fitViewPadding.left,
            rightPadding: fitViewPadding.right,
          });

        if (!viewport) {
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
    // Only follow explicit scroll requests — opening a sidebar panel must not move the canvas.
    // eslint-disable-next-line react-compiler/react-compiler
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getNode, getViewport, previewEnabled, scrollRequest, setViewport]);
}
