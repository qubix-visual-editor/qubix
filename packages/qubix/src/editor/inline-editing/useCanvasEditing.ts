import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { findTarget } from "../canvas/selection";

import { useCanvasEditingListeners } from "./useCanvasEditingListeners";
import { useRichCanvasEdit } from "./useRichCanvasEdit";

import type { Session } from "../api/useSession";

export { textPatch } from "./inlineTextEdit";

export function useCanvasEditing(session: Session) {
  const { scope, setPreview, setEditing } = session.environment;
  const latest = useRef(session);
  useLayoutEffect(() => {
    latest.current = session;
  });

  const { hover, onHover } = useCanvasHover(scope, session.selected, session.selectedIds);
  const { rich, setRich, closeRich } = useRichCanvasEdit(session, latest);
  useCanvasEditingListeners({ latest, scope, revision: session.revision, setRich, onHover });

  useLayoutEffect(() => {
    setEditing(true);
    const canvas = document.querySelector<HTMLElement>(
      `[data-qubix-canvas="${CSS.escape(scope)}"]`,
    );
    canvas?.setAttribute("data-editor-editing", "");

    return () => {
      canvas?.removeAttribute("data-editor-editing");
      setEditing(false);
      setPreview(undefined);
    };
  }, [scope, setPreview, setEditing]);

  return { hover, onHover, rich, closeRich };
}

function useCanvasHover(
  scope: string,
  selected: string | undefined,
  selectedIds: readonly string[],
) {
  const [hover, onHover] = useState<string>();

  useEffect(() => {
    if (!hover || selected === hover || selectedIds.includes(hover)) return;

    const target = findTarget(scope, hover);
    target?.setAttribute("data-qubix-hover", "");
    return () => target?.removeAttribute("data-qubix-hover");
  }, [hover, scope, selected, selectedIds]);

  return { hover, onHover };
}
