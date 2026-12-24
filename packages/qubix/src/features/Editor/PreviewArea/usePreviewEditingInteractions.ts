import { useUnit } from "effector-react";
import { type MouseEvent, type RefObject, useCallback, useEffect, useRef } from "react";

import { getClosestBlockId } from "../lib/editorFrameInteraction";
import { useBlockClipboardActions } from "../lib/useBlockClipboardActions";
import { useBlockDeleteAction } from "../lib/useBlockDeleteAction";
import { usePlainTextInlineEditorMutationObserver } from "../lib/usePlainTextInlineEditorMutationObserver";
import {
  $activeSelectedFrameId,
  $pageBlockTree,
  $previewEnabled,
  $selectedFrame,
  $selectedFrameIds,
  frameChanged,
  frameDeleted,
  frameSelected,
  framesPasted,
  pageConfigSettled,
} from "../models";
import {
  openContextMenuFromEvent,
  useLayerActionsContextMenu,
} from "../Sidebar/LayersList/LayerActionsContextMenu";

export function usePreviewEditingInteractions(previewAreaRef: RefObject<HTMLElement | null>) {
  const previewEnabled = useUnit($previewEnabled);
  const pageBlockTree = useUnit($pageBlockTree);
  const activeSelectedFrameId = useUnit($activeSelectedFrameId);
  const selectedFrameIds = useUnit($selectedFrameIds);
  const selectedFrame = useUnit($selectedFrame);
  const pasteFrames = useUnit(framesPasted);
  const replaceConfig = useUnit(pageConfigSettled);
  const deleteFrame = useUnit(frameDeleted);
  const selectFrame = useUnit(frameSelected);
  const changeFrame = useUnit(frameChanged);
  const { openContextMenu } = useLayerActionsContextMenu();
  const selectedFrameRef = useRef(selectedFrame);

  useEffect(() => {
    selectedFrameRef.current = selectedFrame;
  }, [selectedFrame]);

  useBlockClipboardActions({
    selectedFrame,
    selectedFrameId: activeSelectedFrameId || null,
    pasteFrames,
    replaceConfig,
    isActive: !previewEnabled,
    areaRef: previewAreaRef,
  });

  useBlockDeleteAction({
    selectedFrameIds,
    deleteFrame,
    pageBlocks: pageBlockTree,
    isActive: !previewEnabled,
    areaRef: previewAreaRef,
  });

  usePlainTextInlineEditorMutationObserver({
    rootRef: previewAreaRef,
    enabled: !previewEnabled,
    changeFrame,
    selectFrame,
  });

  const handleRichTextCommit = useCallback(
    (nodeId: string, html: string) => {
      changeFrame({
        id: nodeId,
        type: "richText",
        props: { content: html },
      });
    },
    [changeFrame],
  );

  const handleClickOutside = useCallback(
    (e: MouseEvent<HTMLElement>) => {
      const target = e.target as HTMLElement;
      const isClickOnBlock = target.closest("[data-qubix-node-id]") !== null;
      const isClickOnEditorChrome = target.closest("[data-editor-chrome]") !== null;

      if (!isClickOnBlock && !isClickOnEditorChrome && !previewEnabled) {
        selectFrame("");
      }
    },
    [previewEnabled, selectFrame],
  );

  const handleContextMenu = useCallback(
    (e: MouseEvent<HTMLElement>) => {
      if (previewEnabled) {
        return;
      }

      const blockId = getClosestBlockId(e.target);

      if (!blockId) {
        return;
      }

      e.preventDefault();
      openContextMenuFromEvent(openContextMenu, blockId, e);
    },
    [openContextMenu, previewEnabled],
  );

  return {
    previewEnabled,
    handleRichTextCommit,
    handleClickOutside,
    handleContextMenu,
  };
}
