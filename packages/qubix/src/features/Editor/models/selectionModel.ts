import { combine, createStore, sample } from "effector";

import {
  getFirstChildBlock,
  getNextBlock,
  getParentBlock,
  getPreviousBlock,
} from "../lib/blockNavigation";
import { findBlockById } from "../lib/pageConfigReducers";

import {
  frameDeleted,
  frameHovered,
  frameMovedToModalRequested,
  frameMovedToPageRequested,
  frameSelected,
  frameSelectionToggled,
  frameUnhovered,
  selectFirstChildBlock,
  selectNextBlock,
  selectParentBlock,
  selectPreviousBlock,
} from "./pageConfig.events";
import { $pageConfig } from "./pageConfig.store";
import { $activeModalId, activeModalChanged, getCanvasBlocks } from "./pageConfigModals";

export type SelectedFrames = Record<string, string>;

export const $selectedFrames = createStore<SelectedFrames>({});
export const $activeSelectedFrameId = createStore("");
export const $hoveredFrameId = createStore("");

export const $selectedFrameIds = $selectedFrames.map((frames) => Object.keys(frames));
export const $selectedFramesSameType = $selectedFrames.map((frames) => {
  const types = Object.values(frames);

  return types.length > 0 && new Set(types).size === 1;
});

export const $selectedFrame = combine([$activeSelectedFrameId, $pageConfig, $activeModalId]).map(
  ([frameId, config, activeModalId]) => {
    if (!frameId) return null;

    const location = findBlockById(getCanvasBlocks(config, activeModalId), frameId);

    return location ? location.block : null;
  },
);

function resolveActiveSelectedFrameId(
  frames: SelectedFrames,
  activeId: string,
  preferredId?: string,
): string {
  if (preferredId !== undefined && preferredId in frames) {
    return preferredId;
  }

  if (activeId in frames) {
    return activeId;
  }

  const keys = Object.keys(frames);

  return keys[keys.length - 1] ?? "";
}

sample({
  clock: selectNextBlock,
  source: {
    pageConfig: $pageConfig,
    activeSelectedFrameId: $activeSelectedFrameId,
    activeModalId: $activeModalId,
  },
  filter: ({ activeSelectedFrameId }) => Boolean(activeSelectedFrameId),
  fn: ({ pageConfig, activeSelectedFrameId, activeModalId }) => {
    const nextBlock = getNextBlock(
      getCanvasBlocks(pageConfig, activeModalId),
      activeSelectedFrameId,
    );

    return nextBlock?.id || "";
  },
  target: frameSelected,
});

sample({
  clock: selectPreviousBlock,
  source: {
    pageConfig: $pageConfig,
    activeSelectedFrameId: $activeSelectedFrameId,
    activeModalId: $activeModalId,
  },
  filter: ({ activeSelectedFrameId }) => Boolean(activeSelectedFrameId),
  fn: ({ pageConfig, activeSelectedFrameId, activeModalId }) => {
    const previousBlock = getPreviousBlock(
      getCanvasBlocks(pageConfig, activeModalId),
      activeSelectedFrameId,
    );

    return previousBlock?.id || "";
  },
  target: frameSelected,
});

sample({
  clock: selectParentBlock,
  source: {
    pageConfig: $pageConfig,
    activeSelectedFrameId: $activeSelectedFrameId,
    activeModalId: $activeModalId,
  },
  filter: ({ activeSelectedFrameId }) => Boolean(activeSelectedFrameId),
  fn: ({ pageConfig, activeSelectedFrameId, activeModalId }) => {
    const parentBlock = getParentBlock(
      getCanvasBlocks(pageConfig, activeModalId),
      activeSelectedFrameId,
    );

    return parentBlock?.id || "";
  },
  target: frameSelected,
});

sample({
  clock: selectFirstChildBlock,
  source: {
    pageConfig: $pageConfig,
    activeSelectedFrameId: $activeSelectedFrameId,
    activeModalId: $activeModalId,
  },
  filter: ({ activeSelectedFrameId }) => Boolean(activeSelectedFrameId),
  fn: ({ pageConfig, activeSelectedFrameId, activeModalId }) => {
    const firstChild = getFirstChildBlock(
      getCanvasBlocks(pageConfig, activeModalId),
      activeSelectedFrameId,
    );

    return firstChild?.id || "";
  },
  target: frameSelected,
});

sample({
  clock: frameSelected,
  source: { pageConfig: $pageConfig, activeModalId: $activeModalId },
  fn: ({ pageConfig, activeModalId }, id) => {
    if (!id) {
      return {};
    }

    const location = findBlockById(getCanvasBlocks(pageConfig, activeModalId), id);

    return location ? { [id]: location.block.type } : {};
  },
  target: $selectedFrames,
});

sample({
  clock: frameSelected,
  fn: (id) => id,
  target: $activeSelectedFrameId,
});

$selectedFrames
  .on(frameSelectionToggled, (state, { id, type }) =>
    id in state ? (({ [id]: _, ...rest }) => rest)(state) : { ...state, [id]: type },
  )
  .on(frameDeleted, (state, id) => {
    if (!(id in state)) {
      return state;
    }

    const { [id]: _, ...rest } = state;

    return rest;
  })
  .on(frameMovedToModalRequested, (state, { blockId }) => {
    if (!(blockId in state)) {
      return state;
    }

    const { [blockId]: _, ...rest } = state;

    return rest;
  })
  .on(frameMovedToPageRequested, (state, blockId) => {
    if (!(blockId in state)) {
      return state;
    }

    const { [blockId]: _, ...rest } = state;

    return rest;
  })
  .reset(activeModalChanged);

sample({
  clock: frameSelectionToggled,
  source: { frames: $selectedFrames, activeId: $activeSelectedFrameId },
  fn: ({ frames, activeId }, { id }) => resolveActiveSelectedFrameId(frames, activeId, id),
  target: $activeSelectedFrameId,
});

sample({
  clock: frameDeleted,
  source: { frames: $selectedFrames, activeId: $activeSelectedFrameId },
  fn: ({ frames, activeId }) => resolveActiveSelectedFrameId(frames, activeId),
  target: $activeSelectedFrameId,
});

sample({
  clock: frameMovedToModalRequested,
  source: { frames: $selectedFrames, activeId: $activeSelectedFrameId },
  fn: ({ frames, activeId }) => resolveActiveSelectedFrameId(frames, activeId),
  target: $activeSelectedFrameId,
});

sample({
  clock: frameMovedToPageRequested,
  source: { frames: $selectedFrames, activeId: $activeSelectedFrameId },
  fn: ({ frames, activeId }) => resolveActiveSelectedFrameId(frames, activeId),
  target: $activeSelectedFrameId,
});

$activeSelectedFrameId.reset(activeModalChanged);
$hoveredFrameId.on(frameHovered, (_, id) => id).reset(frameUnhovered);
$hoveredFrameId.reset(activeModalChanged);

sample({
  clock: frameMovedToModalRequested,
  source: $hoveredFrameId,
  filter: (hoveredFrameId, { blockId }) => hoveredFrameId === blockId,
  target: frameUnhovered,
});

sample({
  clock: frameMovedToPageRequested,
  source: $hoveredFrameId,
  filter: (hoveredFrameId, blockId) => hoveredFrameId === blockId,
  target: frameUnhovered,
});
