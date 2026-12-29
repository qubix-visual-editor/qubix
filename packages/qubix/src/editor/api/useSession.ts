import { useState } from "react";

import { useEnvironment } from "../provider/context";
import { useHistory } from "../react/useHistory";

import { useBlockSelection } from "./useBlockSelection";
import { useEditorChrome } from "./useEditorChrome";
import { usePersistence } from "./usePersistence";

import type { UseEditorOptions } from "../types";

async function loadRichText(): Promise<{
  extensions: import("@tiptap/react").Extensions;
  sanitize: (html: string) => string;
}> {
  const [{ richTextExtensions }, { sanitizeRichTextHtml }] = await Promise.all([
    import("../inline-editing/richTextExtensions"),
    import("../../document/sanitizeRichTextHtml"),
  ]);

  return { extensions: richTextExtensions, sanitize: sanitizeRichTextHtml };
}

export function useSession(
  options: UseEditorOptions,
  active: boolean,
  change: (active: boolean) => void,
) {
  const environment = useEnvironment();
  const [notice, setNotice] = useState("");
  const chrome = useEditorChrome(options, active, change);
  const selection = useBlockSelection(environment);
  const history = useHistory(environment, setNotice, environment.suspendHistory);
  const [repairing, setRepairing] = useState(false);

  const persistence = usePersistence(
    environment,
    setNotice,
    () => history.core.getSnapshot().config,
    repairing,
  );

  const api = {
    repairing,
    setRepairing,
    core: history.core,
    attach: history.attach,
    applyRemote: history.applyRemote,
    richText: history.richText,
    loadRichText,
    active,
    open: chrome.open,
    close: chrome.close,
    toggle: chrome.toggle,
    openTab: chrome.openTab,
    undo: history.undo,
    redo: history.redo,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    save: () => persistence.persist("onSaveDraft"),
    isSaving: persistence.isSaving,
  };

  return {
    environment,
    api,
    phone: chrome.phone,
    tab: chrome.tab,
    collapsed: chrome.collapsed,
    collapse: chrome.collapse,
    helpOpen: chrome.helpOpen,
    toggleHelp: chrome.toggleHelp,
    closeHelp: chrome.closeHelp,
    selected: environment.selected,
    selectedIds: environment.selectedIds,
    select: environment.select,
    selectIds: environment.selectIds,
    selectBlock: selection.selectBlock,
    toggleBlock: selection.toggleBlock,
    selectFromEvent: selection.selectFromEvent,
    closeModal: environment.closeModal,
    notice,
    setNotice,
    persist: persistence.persist,
    finish: history.finish,
    revision: history.revision,
  };
}

export type Session = ReturnType<typeof useSession>;
