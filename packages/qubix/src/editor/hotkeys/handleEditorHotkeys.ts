import { belongsToEditor } from "./hotkeyOwner";
import {
  isEditorOverlayOpen,
  isMod,
  isPlainMod,
  isTypingTarget,
  letterKey,
  matchesBracket,
  matchesHelpToggle,
  tabForDigit,
} from "./keys";

import type { Session } from "../api/useSession";
import type { Commands } from "../commands/createCommands";

export type EditorHotkeyState = {
  session: Session;
  commands: Commands;
  dragging: boolean;
};

function consume(event: Event) {
  event.preventDefault();
  event.stopPropagation();
}

function handleEscape(event: KeyboardEvent, session: Session) {
  if (event.repeat || isEditorOverlayOpen(session.environment.scope)) {
    return;
  }

  if (session.helpOpen) {
    consume(event);
    session.closeHelp();

    return;
  }

  if (session.selectedIds.length || session.selected) {
    consume(event);

    const focused = document.activeElement;

    if (
      focused instanceof HTMLElement &&
      belongsToEditor(focused, session.environment.scope) &&
      isTypingTarget(focused)
    ) {
      focused.blur();
    }

    session.select(undefined);
  }
}

function handleHistory(event: KeyboardEvent, session: Session) {
  if (!isMod(event) || event.altKey || letterKey(event) !== "z") {
    return false;
  }

  if (event.shiftKey) {
    if (session.api.canRedo) {
      consume(event);
      session.api.redo();
    }

    return true;
  }

  if (session.api.canUndo) {
    consume(event);
    session.api.undo();
  }

  return true;
}

function handleSelectionKeys(event: KeyboardEvent, commands: Commands) {
  if (event.key === "ArrowUp" && !event.shiftKey) {
    consume(event);

    if (isMod(event)) {
      commands.selectParent();
    } else {
      commands.selectNeighbor(-1);
    }

    return true;
  }

  if (event.key === "ArrowDown" && !event.shiftKey) {
    consume(event);

    if (isMod(event)) {
      commands.selectFirstChild();
    } else {
      commands.selectNeighbor(1);
    }

    return true;
  }

  if (
    event.key === "Enter" &&
    !isMod(event) &&
    !event.shiftKey &&
    !(event.target instanceof HTMLButtonElement) &&
    !(event.target instanceof HTMLAnchorElement)
  ) {
    consume(event);
    commands.selectFirstChild();

    return true;
  }

  return false;
}

function handleCanvasShortcut(event: KeyboardEvent, state: EditorHotkeyState) {
  const { session, commands } = state;
  const tab = tabForDigit(event);

  if (tab) {
    consume(event);
    session.api.openTab(tab);

    return;
  }

  if (handleHistory(event, session)) {
    return;
  }

  const selected = session.selected;
  const letter = letterKey(event);

  if (
    isMod(event) &&
    !event.altKey &&
    (event.code === "KeyG" || letter === "g" || letter === "п")
  ) {
    consume(event);

    if (event.shiftKey) {
      commands.ungroup();
    } else {
      commands.group();
    }

    return;
  }

  if (isPlainMod(event) && letter === "d" && selected) {
    consume(event);
    commands.duplicate(selected);

    return;
  }

  if (isPlainMod(event) && letter === "c" && commands.block) {
    consume(event);
    void commands.copy();

    return;
  }

  if (isPlainMod(event) && matchesBracket(event, "right")) {
    consume(event);
    commands.move(-1);

    return;
  }

  if (isPlainMod(event) && matchesBracket(event, "left")) {
    consume(event);
    commands.move(1);

    return;
  }

  if ((event.key === "Delete" || event.key === "Backspace") && selected) {
    consume(event);
    commands.remove(selected);

    return;
  }

  handleSelectionKeys(event, commands);
}

export function handleEditorKeyDown(event: KeyboardEvent, state: EditorHotkeyState) {
  if (event.isComposing || event.defaultPrevented || state.dragging) {
    return;
  }

  const typing = isTypingTarget(event.target);

  if (matchesHelpToggle(event) && !typing) {
    consume(event);
    state.session.toggleHelp();

    return;
  }

  if (event.key === "Escape") {
    handleEscape(event, state.session);

    return;
  }

  if (typing) {
    return;
  }

  handleCanvasShortcut(event, state);
}

export function handleEditorPaste(event: ClipboardEvent, state: EditorHotkeyState) {
  if (event.defaultPrevented || state.dragging || isTypingTarget(event.target)) {
    return;
  }

  const text =
    event.clipboardData?.getData("text/plain") ||
    event.clipboardData?.getData("application/json") ||
    "";

  if (!text.trim()) {
    return;
  }

  if (state.commands.paste(text)) {
    consume(event);
  }
}
