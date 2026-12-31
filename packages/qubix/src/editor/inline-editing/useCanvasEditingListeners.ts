import { useEffect, type Dispatch, type RefObject, type SetStateAction } from "react";

import { hoverBlock, pickBlock } from "./canvasEditingEvents";

import type { RichEdit } from "./useRichCanvasEdit";
import type { Session } from "../api/useSession";

export type InlineEditSession = {
  latest: RefObject<Session>;
  scope: string;
  setRich: Dispatch<SetStateAction<RichEdit | undefined>>;
  onHover: Dispatch<SetStateAction<string | undefined>>;
  cleanup?: () => void;
};

export function useCanvasEditingListeners({
  latest,
  scope,
  revision,
  repairing,
  setRich,
  onHover,
}: Omit<InlineEditSession, "cleanup"> & { revision: number; repairing: boolean }) {
  useEffect(() => {
    if (repairing) return;

    const editingSession: InlineEditSession = {
      latest,
      scope,
      setRich,
      onHover,
    };

    const onClick = (event: MouseEvent) => pickBlock(event, editingSession);

    const onHoverEvent = (event: PointerEvent) => hoverBlock(event, editingSession);
    const controller = new AbortController();
    const { signal } = controller;

    for (const type of ["click", "auxclick", "dblclick"] as const) {
      window.addEventListener(type, onClick, { capture: true, signal });
    }

    window.addEventListener("pointerover", onHoverEvent, { signal });

    return () => {
      controller.abort();
      editingSession.cleanup?.();
    };
  }, [latest, scope, revision, repairing, setRich, onHover]);
}
