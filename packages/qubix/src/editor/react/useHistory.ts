import { useLayoutEffect, useState, useSyncExternalStore } from "react";

import { type HistoryHost } from "../core/history/historyStore";
import { createDocumentStore } from "../core/store/documentStore";

import type { EmbeddedEnvironment } from "../provider/context";

const groups = new WeakMap<Element, symbol>();
function inputGroup() {
  const input = document.activeElement;
  if (
    !input?.matches(
      "input:not([type=checkbox]),textarea,[contenteditable=true],[data-inline-input]",
    )
  )
    return;
  let group = groups.get(input);
  if (!group) {
    group = Symbol();
    groups.set(input, group);
  }
  return group;
}
export function useHistory(
  environment: EmbeddedEnvironment,
  setNotice: (message: string) => void,
  suspended = false,
) {
  const [store] = useState(() => createDocumentStore(environment, setNotice));
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);

  useLayoutEffect(() => {
    if (!suspended) store.bind(environment, setNotice);
    else store.finish();
  });

  return {
    commit: (config: HistoryHost["pageConfig"], live = false) => {
      return store.commit(config, live ? inputGroup() : undefined);
    },
    undo: store.undo,
    redo: store.redo,
    finish: store.finish,
    canUndo: snapshot.canUndo,
    canRedo: snapshot.canRedo,
    revision: snapshot.revision,
  };
}
