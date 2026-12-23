import { useState } from "react";

import type { EditorTab, UseEditorOptions } from "../types";

export function useEditorChrome(
  options: UseEditorOptions,
  active: boolean,
  change: (active: boolean) => void,
) {
  const [tab, setTab] = useState<EditorTab>(options.defaultTab ?? "layers");
  const [collapsed, collapse] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const open = () => {
    collapse(false);
    change(true);
  };

  const close = () => {
    setHelpOpen(false);
    change(false);
  };

  const toggle = () => {
    if (active) {
      setHelpOpen(false);
    }

    change(!active);
  };

  const openTab = (next: EditorTab) => {
    setHelpOpen(false);
    setTab(next);
    collapse(false);

    if (!active) {
      change(true);
    }
  };

  const toggleHelp = () => {
    collapse(false);
    setHelpOpen((open) => !open);

    if (!active) {
      change(true);
    }
  };

  const closeHelp = () => {
    setHelpOpen(false);
  };

  return {
    tab,
    collapsed,
    collapse,
    helpOpen,
    open,
    close,
    toggle,
    openTab,
    toggleHelp,
    closeHelp,
  };
}
