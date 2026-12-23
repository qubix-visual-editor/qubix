import { useEffect, type Dispatch, type RefObject, type SetStateAction } from "react";

import { cancelInlineEdit, hoverBlock, pickBlock } from "./canvasEditingEvents";

import type { Session } from "../api/useSession";

export type InlineEditSession = {
  latest: RefObject<Session>;
  scope: string;
  setRich: Dispatch<SetStateAction<HTMLElement | undefined>>;
  onHover: Dispatch<SetStateAction<string | undefined>>;
  cleanup?: () => void;
};

export function useCanvasEditingListeners({
  latest,
  scope,
  revision,
  setRich,
  onHover,
}: Omit<InlineEditSession, "cleanup"> & { revision: number }) {
  useEffect(() => {
    const editingSession: InlineEditSession = {
      latest,
      scope,
      setRich,
      onHover,
    };
    const onClick = (event: MouseEvent) => pickBlock(event, editingSession);
    const onHoverEvent = (event: PointerEvent) => hoverBlock(event, editingSession);
    const onKeyDown = (event: KeyboardEvent) => cancelInlineEdit(event, editingSession);

    const controller = new AbortController();
    const { signal } = controller;

    for (const type of ["click", "auxclick", "dblclick"] as const) {
      window.addEventListener(type, onClick, { capture: true, signal });
    }
    window.addEventListener("pointerover", onHoverEvent, { signal });
    window.addEventListener("keydown", onKeyDown, { signal });
    return () => {
      controller.abort();
      editingSession.cleanup?.();
    };
  }, [latest, scope, revision, setRich, onHover]);
}
