import { useEffect, useRef, useState, type RefObject } from "react";

import type { Session } from "../api/useSession";

export type RichEdit = {
  target: HTMLElement;
  tap?: { x: number; y: number };
};

export function useRichCanvasEdit(session: Session, latest: RefObject<Session>) {
  const { selected, revision, tab, collapsed } = session;
  const [rich, setRich] = useState<RichEdit>();
  const [openedRevision, setOpenedRevision] = useState(revision);
  const richWasOpen = useRef(false);
  const richNodeId = rich?.target.closest<HTMLElement>("[data-qubix-node-id]")?.dataset.qubixNodeId;

  // Selection, tab, and history settle in the same click that opens the overlay.
  // Drop the target during render when that block is no longer the active edit.
  if (!rich && openedRevision !== revision) {
    setOpenedRevision(revision);
  } else if (
    rich &&
    (session.api.repairing ||
      richNodeId == null ||
      selected !== richNodeId ||
      (session.phone ? !collapsed : tab !== "edit" || collapsed) ||
      revision !== openedRevision)
  ) {
    setRich(undefined);
  }

  const closeRich = () => {
    latest.current.finish();
    setRich(undefined);
  };

  useEffect(() => {
    if (rich) {
      richWasOpen.current = true;

      return;
    }

    if (!richWasOpen.current) return;

    richWasOpen.current = false;
    latest.current.finish();
  }, [rich, latest]);

  return { rich, setRich, closeRich };
}
