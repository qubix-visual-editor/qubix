import { useEffect, useLayoutEffect, useRef } from "react";

import { handleEditorKeyDown, handleEditorPaste } from "./handleEditorHotkeys";
import { createHotkeyOwner } from "./hotkeyOwner";

import type { EditorHotkeyState } from "./handleEditorHotkeys";
import type { Session } from "../api/useSession";
import type { Commands } from "../commands/createCommands";

const ACTIVATE_EVENTS = ["pointerdown", "click", "focusin"] as const;

export function useEditorHotkeys(
  session: Session,
  commands: Commands,
  drag: { dragging: boolean },
) {
  const { scope } = session.environment;
  const latest = useRef<EditorHotkeyState>({
    session,
    commands,
    dragging: drag.dragging,
  });

  useLayoutEffect(() => {
    latest.current = { session, commands, dragging: drag.dragging };
  });

  useEffect(() => {
    const owner = createHotkeyOwner(scope);
    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };

    const onKeyDown = (event: KeyboardEvent) => {
      if (!latest.current.session.api.repairing && event.key !== "Escape" && owner.owns(event)) {
        handleEditorKeyDown(event, latest.current);
      }
    };
    // Let inputs and menus handle Escape before clearing the canvas selection.
    const onEscape = (event: KeyboardEvent) => {
      if (!latest.current.session.api.repairing && event.key === "Escape" && owner.owns(event)) {
        handleEditorKeyDown(event, latest.current);
      }
    };

    const onPaste = (event: ClipboardEvent) => {
      if (!latest.current.session.api.repairing && owner.owns(event)) {
        handleEditorPaste(event, latest.current);
      }
    };

    for (const name of ACTIVATE_EVENTS) {
      window.addEventListener(name, owner.activate, options);
    }

    document.addEventListener("keydown", onKeyDown, options);
    document.addEventListener("keydown", onEscape, { signal: controller.signal });
    document.addEventListener("paste", onPaste, options);

    return () => {
      controller.abort();
    };
  }, [scope]);
}
