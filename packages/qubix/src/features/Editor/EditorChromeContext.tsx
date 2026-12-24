import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { type LeftSidebarPanelKey } from "./layoutConstants";

type EditorChromeContextValue = {
  activeLeftPanel: LeftSidebarPanelKey;
  togglePanel: (panel: LeftSidebarPanelKey) => void;
  closePanel: () => void;
  shortcutsHelpOpen: boolean;
  toggleShortcutsHelp: () => void;
  closeShortcutsHelp: () => void;
};

const EditorChromeContext = createContext<EditorChromeContextValue | null>(null);

export function EditorChromeProvider({ children }: { children: ReactNode }) {
  const [activeLeftPanel, setActiveLeftPanel] = useState<LeftSidebarPanelKey>("layers");
  const [shortcutsHelpOpen, setShortcutsHelpOpen] = useState(false);

  const togglePanel = useCallback((panel: LeftSidebarPanelKey) => {
    setActiveLeftPanel((prev) => (prev === panel ? "layers" : panel));
  }, []);

  const closePanel = useCallback(() => {
    setActiveLeftPanel("layers");
  }, []);

  const toggleShortcutsHelp = useCallback(() => {
    setShortcutsHelpOpen((open) => !open);
  }, []);

  const closeShortcutsHelp = useCallback(() => {
    setShortcutsHelpOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      activeLeftPanel,
      togglePanel,
      closePanel,
      shortcutsHelpOpen,
      toggleShortcutsHelp,
      closeShortcutsHelp,
    }),
    [
      activeLeftPanel,
      togglePanel,
      closePanel,
      shortcutsHelpOpen,
      toggleShortcutsHelp,
      closeShortcutsHelp,
    ],
  );

  return <EditorChromeContext.Provider value={value}>{children}</EditorChromeContext.Provider>;
}

export function useEditorChrome() {
  const context = useContext(EditorChromeContext);

  if (!context) {
    throw new Error("useEditorChrome must be used within EditorChromeProvider");
  }

  return context;
}
