import { createFactory } from "@withease/factories";
import {
  combine,
  createEvent,
  createStore,
  sample,
  type EventCallable,
  type Store,
  type Unit,
} from "effector";

type HistoryState<T> = {
  history: T[];
  index: number;
  pending: boolean;
  lastTrackedAt: number | null;
};

type CreateHistoryParams<T, ResetPayload> = {
  source: Store<T>;
  reset: Unit<ResetPayload>;
  getInitialSnapshot: (payload: ResetPayload) => T;
  track: Unit<unknown> | Unit<unknown>[];
  maxLength?: number;
  cloneSnapshot?: (snapshot: T) => T;
  coalesceWindowMs?: number;
};

type CreateHistoryResult<T> = {
  $history: Store<T[]>;
  $historyIndex: Store<number>;
  $canUndo: Store<boolean>;
  $canRedo: Store<boolean>;
  undo: EventCallable<void>;
  redo: EventCallable<void>;
  snapshotApplied: EventCallable<T>;
};

const DEFAULT_MAX_LENGTH = 15;
const DEFAULT_COALESCE_WINDOW_MS = 250;

export const createHistory = createFactory(
  <T, ResetPayload>({
    source,
    reset,
    getInitialSnapshot,
    track,
    maxLength = DEFAULT_MAX_LENGTH,
    cloneSnapshot = (snapshot) => snapshot,
    coalesceWindowMs = DEFAULT_COALESCE_WINDOW_MS,
  }: CreateHistoryParams<T, ResetPayload>): CreateHistoryResult<T> => {
    const undo = createEvent();
    const redo = createEvent();
    const snapshotApplied = createEvent<T>();
    const $historyState = createStore<HistoryState<T>>({
      history: [],
      index: 0,
      pending: false,
      lastTrackedAt: null,
    });

    const $history = $historyState.map(({ history }) => history);
    const $historyIndex = $historyState.map(({ index }) => index);
    const $canUndo = combine($historyIndex, (index) => index > 0);
    const $canRedo = combine(
      $history,
      $historyIndex,
      (history, index) => index < history.length - 1,
    );

    const trackTriggers = Array.isArray(track) ? track : [track];

    const undoComputed = sample({
      clock: undo,
      source: $historyState,
      filter: ({ index }) => index > 0,
      fn: ({ history, index }) => {
        const nextIndex = index - 1;
        return {
          index: nextIndex,
          snapshot: cloneSnapshot(history[nextIndex]),
        };
      },
    });

    const redoComputed = sample({
      clock: redo,
      source: $historyState,
      filter: ({ history, index }) => index < history.length - 1,
      fn: ({ history, index }) => {
        const nextIndex = index + 1;
        return {
          index: nextIndex,
          snapshot: cloneSnapshot(history[nextIndex]),
        };
      },
    });

    $historyState
      .on(reset, (_, payload) => ({
        history: [cloneSnapshot(getInitialSnapshot(payload))],
        index: 0,
        pending: false,
        lastTrackedAt: null,
      }))
      .on(trackTriggers, (state) => ({ ...state, pending: true }))
      .on(source.updates, (state, snapshot) => {
        if (!state.pending) {
          return state;
        }

        const nextSnapshot = cloneSnapshot(snapshot);
        const now = Date.now();
        const shouldCoalesce =
          state.lastTrackedAt !== null &&
          now - state.lastTrackedAt <= coalesceWindowMs &&
          state.index === state.history.length - 1;

        if (shouldCoalesce) {
          return {
            history: replaceSnapshot(state.history, state.index, nextSnapshot),
            index: state.index,
            pending: false,
            lastTrackedAt: now,
          };
        }

        const { history, index } = pushSnapshot(
          state.history,
          state.index,
          nextSnapshot,
          maxLength,
        );
        return { history, index, pending: false, lastTrackedAt: now };
      })
      .on(undoComputed, (state, { index }) => ({
        ...state,
        index,
        lastTrackedAt: null,
        pending: false,
      }))
      .on(redoComputed, (state, { index }) => ({
        ...state,
        index,
        lastTrackedAt: null,
        pending: false,
      }));

    sample({
      clock: undoComputed,
      fn: ({ snapshot }) => snapshot,
      target: snapshotApplied,
    });

    sample({
      clock: redoComputed,
      fn: ({ snapshot }) => snapshot,
      target: snapshotApplied,
    });

    return {
      $history,
      $historyIndex,
      $canUndo,
      $canRedo,
      undo,
      redo,
      snapshotApplied,
    };
  },
);

function pushSnapshot<T>(
  history: T[],
  index: number,
  snapshot: T,
  maxLength: number,
): { history: T[]; index: number } {
  const trimmed = history.slice(0, index + 1);
  const next = [...trimmed, snapshot];
  const bounded = next.length > maxLength ? next.slice(-maxLength) : next;

  return {
    history: bounded,
    index: bounded.length - 1,
  };
}

function replaceSnapshot<T>(history: T[], index: number, snapshot: T): T[] {
  if (index < 0 || index >= history.length) {
    return history;
  }

  return history.map((item, itemIndex) => (itemIndex === index ? snapshot : item));
}
