import { useReactFlow, useStore, useViewport } from "@xyflow/react";
import { useUnit } from "effector-react";
import { useCallback, useEffect, useMemo } from "react";

import { getCtrlOrCmd, isMacPlatform } from "@/lib/keyModifiers";

import { useEditorChrome } from "../../../EditorChromeContext";
import { consumeKeyboardEvent } from "../../../lib/hooks/keyboard/utils/keyboardEventUtils";
import { isInputElement } from "../../../lib/hooks/utils/domUtils";
import { $previewEnabled } from "../../../models";
import { getPreviewFlowFitViewPadding } from "../../PreviewFlowCanvas/usePreviewFlowViewport";

export const ZOOM_PRESETS = [
  { label: "200%", value: 2 },
  { label: "100%", value: 1 },
  { label: "50%", value: 0.5 },
] as const;

const ZOOM_EPSILON = 0.01;

export function isActiveZoomPreset(currentZoom: number, presetZoom: number): boolean {
  return Math.abs(currentZoom - presetZoom) < ZOOM_EPSILON;
}

function isZoomInKey(event: KeyboardEvent): boolean {
  return event.key === "+" || event.key === "=";
}

function isZoomOutKey(event: KeyboardEvent): boolean {
  return event.key === "-" || event.key === "_";
}

function isFitToScreenKey(event: KeyboardEvent): boolean {
  return (
    event.shiftKey &&
    !getCtrlOrCmd(event) &&
    !event.altKey &&
    (event.key === "1" || event.key === "!")
  );
}

export function usePreviewZoomControl() {
  const previewEnabled = useUnit($previewEnabled);
  const { activeLeftPanel } = useEditorChrome();
  const fitViewPadding = useMemo(
    () => getPreviewFlowFitViewPadding(activeLeftPanel, !previewEnabled),
    [activeLeftPanel, previewEnabled],
  );
  const { zoom } = useViewport();
  const { getViewport, setViewport, fitView, zoomIn, zoomOut } = useReactFlow();
  const { width, height } = useStore((state) => ({ width: state.width, height: state.height }));
  const mod = useMemo(() => (isMacPlatform() ? "⌘" : "Ctrl"), []);
  const zoomPercent = Math.round(zoom * 100);

  const setZoom = useCallback(
    (nextZoom: number) => {
      const { x, y, zoom: currentZoom } = getViewport();
      const centerX = (-x + width / 2) / currentZoom;
      const centerY = (-y + height / 2) / currentZoom;

      setViewport({
        x: width / 2 - centerX * nextZoom,
        y: height / 2 - centerY * nextZoom,
        zoom: nextZoom,
      });
    },
    [getViewport, height, setViewport, width],
  );

  const handleZoomIn = useCallback(() => {
    zoomIn({ duration: 200 });
  }, [zoomIn]);

  const handleZoomOut = useCallback(() => {
    zoomOut({ duration: 200 });
  }, [zoomOut]);

  const fitToScreen = useCallback(() => {
    fitView({ padding: fitViewPadding, duration: 200 });
  }, [fitView, fitViewPadding]);

  const resetTo100 = useCallback(() => {
    setZoom(1);
  }, [setZoom]);

  useEffect(() => {
    if (previewEnabled) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isInputElement(document.activeElement)) {
        return;
      }

      const ctrlOrCmd = getCtrlOrCmd(event);

      if (ctrlOrCmd && !event.altKey && isZoomInKey(event)) {
        consumeKeyboardEvent(event);
        handleZoomIn();
        return;
      }

      if (ctrlOrCmd && !event.altKey && isZoomOutKey(event)) {
        consumeKeyboardEvent(event);
        handleZoomOut();
        return;
      }

      if (ctrlOrCmd && !event.shiftKey && !event.altKey && event.key === "0") {
        consumeKeyboardEvent(event);
        resetTo100();
        return;
      }

      if (isFitToScreenKey(event)) {
        consumeKeyboardEvent(event);
        fitToScreen();
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [fitToScreen, handleZoomIn, handleZoomOut, previewEnabled, resetTo100]);

  return {
    zoom,
    zoomPercent,
    mod,
    setZoom,
    handleZoomIn,
    handleZoomOut,
    fitToScreen,
    resetTo100,
    isActiveZoomPreset,
  };
}
