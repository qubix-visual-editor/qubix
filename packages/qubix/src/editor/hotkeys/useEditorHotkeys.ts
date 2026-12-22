import { useEffect, useLayoutEffect, useRef } from "react";

import { isEditorOverlayOpen, isMod, isTypingTarget, matchesHelpToggle, tabForDigit } from "./keys";

import type { Session } from "../api/useSession";
import type { Commands } from "../react/useCommands";

function consume(event: Event) {
  event.preventDefault();
  event.stopPropagation();
}

export function useEditorHotkeys(
  session: Session,
  commands: Commands,
  drag: { dragging: boolean },
) {
  const latest = useRef({ session, commands, drag });
  useLayoutEffect(() => {
    latest.current = { session, commands, drag };
  });

  useEffect(() => {
    const scope = latest.current.session.environment.scope;
    let active = false;
    const belongsToEditor = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false;
      const owner = target.closest<HTMLElement>(
        "[data-qubix-node-scope],[data-qubix-embedded-ui],[data-qubix-canvas],[data-qubix-popover]",
      )?.dataset;
      return (
        (owner?.qubixNodeScope ??
          owner?.qubixEmbeddedUi ??
          owner?.qubixCanvas ??
          owner?.qubixPopover) === scope
      );
    };
    const activate = (event: Event) => {
      active = belongsToEditor(event.target);
    };
    const owns = (event: Event) =>
      event.target === document || event.target === document.body
        ? active &&
          (!document.activeElement ||
            document.activeElement === document.body ||
            belongsToEditor(document.activeElement))
        : belongsToEditor(event.target);
    const onKeyDown = (event: KeyboardEvent) => {
      if (!owns(event) || event.isComposing || event.defaultPrevented) {
        return;
      }

      const { session, commands, drag } = latest.current;
      if (drag.dragging) {
        return;
      }

      const typing = isTypingTarget(event.target);
      const mod = isMod(event);
      const key = event.key;
      const lower = key.length === 1 ? key.toLowerCase() : key;

      if (matchesHelpToggle(event) && !typing) {
        consume(event);
        session.toggleHelp();
        return;
      }

      if (key === "Escape") {
        if (typing || isEditorOverlayOpen(scope)) {
          return;
        }
        if (session.helpOpen) {
          consume(event);
          session.closeHelp();
          return;
        }
        if (session.selectedIds.length || session.selected) {
          consume(event);
          session.select(undefined);
        }
        return;
      }

      if (typing) {
        return;
      }

      const tab = tabForDigit(event);
      if (tab) {
        consume(event);
        session.api.openTab(tab);
        return;
      }

      if (mod && !event.altKey && lower === "z") {
        if (event.shiftKey) {
          if (session.api.canRedo) {
            consume(event);
            session.api.redo();
          }
          return;
        }
        if (session.api.canUndo) {
          consume(event);
          session.api.undo();
        }
        return;
      }

      if (mod && !event.altKey && !event.shiftKey && lower === "d" && session.selected) {
        consume(event);
        commands.duplicate(session.selected);
        return;
      }

      if (mod && !event.altKey && !event.shiftKey && lower === "c" && commands.block) {
        consume(event);
        void commands.copy();
        return;
      }

      if (
        mod &&
        !event.altKey &&
        !event.shiftKey &&
        (key === "]" || event.code === "BracketRight")
      ) {
        consume(event);
        commands.move(-1);
        return;
      }

      if (
        mod &&
        !event.altKey &&
        !event.shiftKey &&
        (key === "[" || event.code === "BracketLeft")
      ) {
        consume(event);
        commands.move(1);
        return;
      }

      if ((key === "Delete" || key === "Backspace") && session.selected) {
        consume(event);
        commands.remove(session.selected);
        return;
      }

      if (key === "ArrowUp" && !event.shiftKey) {
        consume(event);
        if (mod) {
          commands.selectParent();
        } else {
          commands.selectNeighbor(-1);
        }
        return;
      }

      if (key === "ArrowDown" && !event.shiftKey) {
        consume(event);
        if (mod) {
          commands.selectFirstChild();
        } else {
          commands.selectNeighbor(1);
        }
        return;
      }

      if (
        key === "Enter" &&
        !mod &&
        !event.shiftKey &&
        !(event.target instanceof HTMLButtonElement) &&
        !(event.target instanceof HTMLAnchorElement)
      ) {
        consume(event);
        commands.selectFirstChild();
      }
    };

    const onPaste = (event: ClipboardEvent) => {
      if (
        !owns(event) ||
        event.defaultPrevented ||
        latest.current.drag.dragging ||
        isTypingTarget(event.target)
      ) {
        return;
      }

      const text =
        event.clipboardData?.getData("text/plain") ||
        event.clipboardData?.getData("application/json") ||
        "";
      if (!text.trim()) {
        return;
      }

      if (latest.current.commands.paste(text)) {
        consume(event);
      }
    };

    for (const name of ["pointerdown", "click", "focusin"])
      window.addEventListener(name, activate, true);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("paste", onPaste, true);

    return () => {
      for (const name of ["pointerdown", "click", "focusin"])
        window.removeEventListener(name, activate, true);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("paste", onPaste, true);
    };
  }, []);
}
