import { sample, type EventCallable, type StoreWritable } from "effector";

import { type QubixNode } from "@/validation";

import {
  addFrame,
  copyFrame,
  deleteFrame,
  duplicateFrame,
  groupFrames,
  insertTemplate,
  moveFrame,
  moveFrameDown,
  moveFrameToModal,
  moveFrameToPage,
  moveFrameUp,
  pasteFrames,
  toggleFrameVisibility,
  ungroupFrame,
  updateBlockInTree,
  updateFrame,
} from "../lib/pageConfigReducers";

import { type EditorPageConfig } from "./editorPageConfig";
import { frameChanged } from "./frameChanged";
import { $mode } from "./mode";
import {
  frameAdded,
  frameCopied,
  frameDeleted,
  frameDuplicated,
  frameMoved,
  frameMovedDown,
  frameMovedToModalRequested,
  frameMovedToPageRequested,
  frameMovedUp,
  framesGrouped,
  framesPasted,
  frameSelected,
  frameUngrouped,
  frameVisibilityToggled,
  layerTitleChanged,
  templateInserted,
} from "./pageConfig.events";
import { $activeModalId, getModalBlocks, updateCanvasConfig } from "./pageConfigModals";

export function bindPageConfigMutations(pageConfigStore: StoreWritable<EditorPageConfig>): void {
  function bindCanvasMutation<T>(
    clock: EventCallable<T>,
    apply: (canvasConfig: EditorPageConfig, payload: T) => EditorPageConfig,
  ) {
    sample({
      clock,
      source: { pageConfig: pageConfigStore, activeModalId: $activeModalId },
      fn: ({ pageConfig, activeModalId }, payload) =>
        updateCanvasConfig(pageConfig, activeModalId, (canvasConfig) =>
          apply(canvasConfig, payload),
        ),
      target: pageConfigStore,
    });
  }

  bindCanvasMutation(frameAdded, (canvasConfig, { componentType, position }) =>
    addFrame(canvasConfig, componentType, position),
  );

  bindCanvasMutation(frameMovedUp, (canvasConfig, blockId) => moveFrameUp(canvasConfig, blockId));

  bindCanvasMutation(frameMovedDown, (canvasConfig, blockId) =>
    moveFrameDown(canvasConfig, blockId),
  );

  bindCanvasMutation(frameMoved, (canvasConfig, { blockId, position }) =>
    moveFrame(canvasConfig, blockId, position),
  );

  sample({
    clock: frameMovedToModalRequested,
    source: { pageConfig: pageConfigStore, activeModalId: $activeModalId },
    fn: ({ pageConfig, activeModalId }, { blockId, targetModalId }) =>
      moveFrameToModal(pageConfig, activeModalId, targetModalId, blockId),
    target: pageConfigStore,
  });

  sample({
    clock: frameMovedToPageRequested,
    source: { pageConfig: pageConfigStore, activeModalId: $activeModalId },
    fn: ({ pageConfig, activeModalId }, blockId) =>
      moveFrameToPage(pageConfig, activeModalId, blockId),
    target: pageConfigStore,
  });

  bindCanvasMutation(frameDeleted, (canvasConfig, blockId) => deleteFrame(canvasConfig, blockId));

  bindCanvasMutation(frameCopied, (canvasConfig, blockId) => copyFrame(canvasConfig, blockId));

  bindCanvasMutation(frameDuplicated, (canvasConfig, blockId) =>
    duplicateFrame(canvasConfig, blockId),
  );

  bindCanvasMutation(frameUngrouped, (canvasConfig, blockId) =>
    ungroupFrame(canvasConfig, blockId),
  );

  const framesGroupedApplied = sample({
    clock: framesGrouped,
    source: { pageConfig: pageConfigStore, activeModalId: $activeModalId },
    fn: ({ pageConfig, activeModalId }, blockIds) => {
      const canvasConfig = activeModalId
        ? { ...pageConfig, blocks: getModalBlocks(pageConfig, activeModalId) }
        : pageConfig;
      const result = groupFrames(canvasConfig, blockIds);

      if (!result) {
        return null;
      }

      return {
        pageConfig: updateCanvasConfig(pageConfig, activeModalId, () => result.config),
        groupId: result.groupId,
      };
    },
  });

  sample({
    clock: framesGroupedApplied,
    filter: (result): result is NonNullable<typeof result> => result !== null,
    fn: (result) => result?.pageConfig as unknown as EditorPageConfig,
    target: pageConfigStore,
  });

  sample({
    clock: framesGroupedApplied,
    filter: (result): result is NonNullable<typeof result> => result !== null,
    fn: (result) => result?.groupId ?? "",
    target: frameSelected,
  });

  bindCanvasMutation(framesPasted, (canvasConfig, { block, insertAfterId }) =>
    pasteFrames(canvasConfig, block, insertAfterId),
  );

  bindCanvasMutation(frameChanged, (canvasConfig, update) => updateFrame(canvasConfig, update));

  bindCanvasMutation(templateInserted, (canvasConfig, template) =>
    insertTemplate(canvasConfig, template),
  );

  bindCanvasMutation(layerTitleChanged, (canvasConfig, { id, title }) => ({
    ...canvasConfig,
    blocks: updateBlockInTree(canvasConfig.blocks, id, (block) => ({
      ...block,
      layerTitle: title || undefined,
    })) as QubixNode[],
  }));

  sample({
    clock: frameVisibilityToggled,
    source: { pageConfig: pageConfigStore, mode: $mode, activeModalId: $activeModalId },
    fn: ({ pageConfig, mode, activeModalId }, blockId) =>
      updateCanvasConfig(pageConfig, activeModalId, (canvasConfig) =>
        toggleFrameVisibility(canvasConfig, blockId, mode),
      ),
    target: pageConfigStore,
  });
}
