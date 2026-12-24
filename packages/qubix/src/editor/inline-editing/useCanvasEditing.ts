import { useLayoutEffect, useRef, useState } from "react";

import { useCanvasEditingListeners } from "./useCanvasEditingListeners";
import { useRichCanvasEdit } from "./useRichCanvasEdit";

import type { Session } from "../api/useSession";

export { textPatch } from "./inlineTextEdit";

export function useCanvasEditing(session: Session) {
  const { scope, setPreview, setEditing } = session.environment;
  const latest = useRef(session);
  const [hover, onHover] = useState<string>();
  const { rich, setRich, closeRich } = useRichCanvasEdit(session, latest);

  useLayoutEffect(() => {
    latest.current = session;
  });

  useCanvasEditingListeners({ latest, scope, revision: session.revision, setRich, onHover });

  useLayoutEffect(() => {
    setEditing(true);
    return () => {
      setEditing(false);
      setPreview(undefined);
    };
  }, [setPreview, setEditing]);

  return { hover, onHover, rich, closeRich };
}
