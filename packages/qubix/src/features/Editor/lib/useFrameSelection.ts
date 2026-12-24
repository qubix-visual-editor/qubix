import { useProvidedScope, useStoreMap, useUnit } from "effector-react";
import { useCallback } from "react";

import { getCtrlOrCmd } from "@/lib/keyModifiers";

import { getPreviewDeviceFromElement } from "@/integration/qubixViewport";

import {
  $hoveredFrameId,
  $mode,
  $previewEnabled,
  $selectedFrames,
  frameHovered,
  frameSelected,
  frameSelectionToggled,
  frameUnhovered,
  modeChanged,
} from "../models";

import { refocusEditorArea } from "./hooks/keyboard/utils/keyboardEventUtils";

export function useFrameSelection(frameId: string, blockType: string) {
  const scope = useProvidedScope();
  const isSelected = useStoreMap({
    store: $selectedFrames,
    keys: [frameId],
    fn: (selectedFrames, [id]) => id in selectedFrames,
  });
  const isSoleSelection = useStoreMap({
    store: $selectedFrames,
    keys: [frameId],
    fn: (selectedFrames, [id]) => id in selectedFrames && Object.keys(selectedFrames).length === 1,
  });
  const isHovered = useStoreMap({
    store: $hoveredFrameId,
    keys: [frameId],
    fn: (hoveredFrameId, [id]) => hoveredFrameId === id,
  });
  const previewEnabled = useUnit($previewEnabled);
  const currentMode = useUnit($mode);
  const selectFrame = useUnit(frameSelected);
  const toggleFrameSelection = useUnit(frameSelectionToggled);
  const changeMode = useUnit(modeChanged);
  const hoverFrame = useUnit(frameHovered);
  const unhoverFrame = useUnit(frameUnhovered);

  const handleSelect = useCallback(
    (e: React.MouseEvent) => {
      if (!previewEnabled) {
        // Always cancel default (e.g. <a href> navigation) while editing;
        // link-type tooltips re-enable pointer-events on anchors for hover.
        e.preventDefault();
        e.stopPropagation();

        const previewMode = getPreviewDeviceFromElement(e.currentTarget as HTMLElement);

        if (previewMode && previewMode !== currentMode) {
          changeMode(previewMode);
        }

        if (getCtrlOrCmd(e.nativeEvent)) {
          toggleFrameSelection({ id: frameId, type: blockType });
        } else {
          selectFrame(frameId);
        }

        refocusEditorArea(document.querySelector<HTMLElement>("[data-preview-area]"));
      }
    },
    [
      blockType,
      changeMode,
      currentMode,
      frameId,
      previewEnabled,
      selectFrame,
      toggleFrameSelection,
    ],
  );

  const handleMouseEnter = useCallback(
    (e: React.MouseEvent) => {
      if (previewEnabled) {
        return;
      }

      e.stopPropagation();

      if (isSelected) {
        unhoverFrame();
        return;
      }

      hoverFrame(frameId);
    },
    [frameId, hoverFrame, isSelected, previewEnabled, unhoverFrame],
  );

  const handleMouseLeave = useCallback(
    (e: React.MouseEvent) => {
      if (previewEnabled) {
        return;
      }

      e.stopPropagation();

      const related = e.relatedTarget;
      if (related instanceof Node && (e.currentTarget as HTMLElement).contains(related)) {
        return;
      }

      if (related instanceof Element) {
        const nextBlock = related.closest<HTMLElement>("[data-qubix-node-id]");
        const nextId = nextBlock?.dataset.qubixNodeId;

        if (nextId) {
          const selectedFrames = scope?.getState($selectedFrames) ?? {};

          if (nextId in selectedFrames) {
            unhoverFrame();
          } else {
            hoverFrame(nextId);
          }
          return;
        }
      }

      unhoverFrame();
    },
    [hoverFrame, previewEnabled, scope, unhoverFrame],
  );

  return {
    isSelected,
    isSoleSelection,
    isHovered,
    previewEnabled,
    handleSelect,
    handleMouseEnter,
    handleMouseLeave,
  };
}
