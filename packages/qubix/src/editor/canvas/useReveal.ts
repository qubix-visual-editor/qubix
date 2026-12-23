import { useLayoutEffect } from "react";

import { findTarget, scrollTargetIntoView } from "./selection";

import type { Session } from "../api/useSession";

export function useReveal(session: Session) {
  const { selected, environment } = session;
  const { scope, openedModalId } = environment;

  useLayoutEffect(() => {
    if (!selected) {
      return;
    }

    const tryReveal = () => {
      const target = findTarget(scope, selected);

      if (!target) {
        return false;
      }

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
  }, [openedModalId, scope, selected]);
}
