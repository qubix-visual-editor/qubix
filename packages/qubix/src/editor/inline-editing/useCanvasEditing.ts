import { useLayoutEffect, useRef, useState } from "react";

import { useCanvasEditingListeners } from "./useCanvasEditingListeners";
import { useRichCanvasEdit } from "./useRichCanvasEdit";
import { useVariableHighlights } from "./useVariableHighlights";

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

  useVariableHighlights(session.environment.pageConfig, scope);
  useCanvasEditingListeners({
    latest,
    scope,
    revision: session.revision,
    repairing: session.api.repairing,
    setRich,
    onHover,
  });

  useLayoutEffect(() => {
    // Choose once per editing session. Resizing must not override a manual preview.
    setPreview(latest.current.phone ? "mobile" : "desktop");
    setEditing(true);

    return () => {
      setEditing(false);
      setPreview(undefined);
    };
  }, [setPreview, setEditing]);

  return { hover, onHover, rich, setRich, closeRich };
}
