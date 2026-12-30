import { useLayoutEffect, useRef } from "react";

import { findTarget, scrollTargetIntoView } from "./selection";

import type { Session } from "../api/useSession";

export function useReveal(session: Session) {
  const { selected, canvasReveal, environment } = session;
  const { scope, openedModalId } = environment;
  const selectedRef = useRef(selected);
  const handledReveal = useRef(0);

  useLayoutEffect(() => {
    selectedRef.current = selected;
  });

  useLayoutEffect(() => {
    const id = selectedRef.current;

    if (!canvasReveal || canvasReveal === handledReveal.current || !id) {
      return;
    }

    const tryReveal = () => {
      const target = findTarget(scope, id);

      if (!target) {
        return false;
      }

      handledReveal.current = canvasReveal;
      scrollTargetIntoView(target);

      return true;
    };

    if (tryReveal()) {
      return;
    }

    const observer = new MutationObserver(() => {
      if (tryReveal()) {
        observer.disconnect();
      }
    });

    observer.observe(document.documentElement, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, [canvasReveal, openedModalId, scope]);
}
