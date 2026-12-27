import { useLayoutEffect, useState, useSyncExternalStore } from "react";

import { createCoreSession } from "../core/createEditorCore";

import type { EmbeddedEnvironment } from "../provider/context";

export function useHistory(
  environment: EmbeddedEnvironment,
  setNotice: (message: string) => void,
  suspended = false,
) {
  const [session] = useState(() => {
    const {
      core: { dispose, ...core },
      bind,
      attach,
      applyRemote,
      richText,
      finish,
    } = createCoreSession(environment, setNotice);

    // Strict Mode can reconnect the same session immediately after cleanup.
    let connected = false;

    function connect() {
      connected = true;

      return () => {
        connected = false;

        queueMicrotask(() => {
          if (!connected) {
            dispose();
          }
        });
      };
    }

    return { core, bind, finish, connect, attach, applyRemote, richText };
  });

  const { core, finish } = session;
  const snapshot = useSyncExternalStore(core.subscribe, core.getSnapshot, core.getSnapshot);

  useLayoutEffect(() => session.connect(), [session]);

  useLayoutEffect(() => {
    if (suspended) {
      finish();
    } else {
      session.bind(environment, setNotice);
    }
  });

  return {
    core,
    attach: session.attach,
    applyRemote: session.applyRemote,
    richText: session.richText,
    undo: () => core.undo() === true,
    redo: () => core.redo() === true,
    finish,
    canUndo: snapshot.canUndo,
    canRedo: snapshot.canRedo,
    revision: snapshot.revision,
  };
}
