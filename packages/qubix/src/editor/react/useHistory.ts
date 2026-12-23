import { useLayoutEffect, useState, useSyncExternalStore } from "react";

import { createDocumentStore } from "../core/store/documentStore";

import { liveEditGroup } from "./liveEditGroup";

import type { HistoryHost } from "../core/history/historyStore";
import type { EmbeddedEnvironment } from "../provider/context";

export function useHistory(
  environment: EmbeddedEnvironment,
  setNotice: (message: string) => void,
  suspended = false,
) {
  const [store] = useState(() => createDocumentStore(environment, setNotice));
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);

  useLayoutEffect(() => {
    if (suspended) {
      store.finish();
      return;
    }

    store.bind(environment, setNotice);
  });

  const commit = (config: HistoryHost["pageConfig"], live = false) => {
    return store.commit(config, live ? liveEditGroup() : undefined);
  };

  return {
    commit,
    undo: store.undo,
    redo: store.redo,
    finish: store.finish,
    canUndo: snapshot.canUndo,
    canRedo: snapshot.canRedo,
    revision: snapshot.revision,
  };
}
