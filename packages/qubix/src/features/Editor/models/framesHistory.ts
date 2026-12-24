import { invoke } from "@withease/factories";

import { createHistory } from "@/lib/history";

import {
  prepareEditorPageConfig,
  type EditorPageConfig,
  type IncomingEditorPageConfig,
} from "./editorPageConfig";
import { frameChanged } from "./frameChanged";
import {
  $pageConfig,
  frameAdded,
  frameDeleted,
  frameDuplicated,
  frameMovedToModalRequested,
  frameMovedToPageRequested,
  frameUngrouped,
  framesGrouped,
  frameCopied,
  framesPasted,
  frameMovedUp,
  frameMovedDown,
  frameMoved,
  frameVisibilityToggled,
  modalAdded,
  modalDeleted,
  modalTitleChanged,
  modalWidthChanged,
  pageConfigSettled,
  templateInserted,
  layerTitleChanged,
} from "./pageConfig";

const MAX_LEN = 100;

const {
  $canUndo,
  $canRedo,
  undo,
  redo,
  snapshotApplied: pageConfigHistoryApplied,
} = invoke(() =>
  createHistory<EditorPageConfig, IncomingEditorPageConfig>({
    source: $pageConfig,
    reset: pageConfigSettled,
    getInitialSnapshot: prepareEditorPageConfig,
    track: [
      frameUngrouped,
      framesGrouped,
      frameCopied,
      frameDuplicated,
      framesPasted,
      frameAdded,
      frameChanged,
      frameDeleted,
      frameMovedUp,
      frameMovedDown,
      frameMoved,
      frameVisibilityToggled,
      layerTitleChanged,
      frameMovedToModalRequested,
      frameMovedToPageRequested,
      templateInserted,
      modalAdded,
      modalDeleted,
      modalTitleChanged,
      modalWidthChanged,
    ],
    maxLength: MAX_LEN,
    cloneSnapshot: (snapshot) => ({ ...snapshot }),
  }),
);

export { $canUndo, $canRedo, undo, redo };

$pageConfig.on(pageConfigHistoryApplied, (_, config) => config);
