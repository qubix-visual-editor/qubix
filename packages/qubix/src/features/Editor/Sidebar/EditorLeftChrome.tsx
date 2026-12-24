import { useUnit } from "effector-react";

import { useEditorChrome } from "../EditorChromeContext";
import { EDITOR_SIDEBAR_PANEL_MAX_HEIGHT } from "../layoutConstants";
import { $previewEnabled } from "../models";
import { floatingChromeStyles } from "../styles";

import { EditorSidePanel } from "./EditorSidePanel";
import { useSidebarPanelKeyboardShortcuts } from "./useSidebarPanelKeyboardShortcuts";

import styles from "./EditorLeftChrome.module.scss";

export function EditorLeftChrome() {
  const previewEnabled = useUnit($previewEnabled);
  const { activeLeftPanel, closePanel } = useEditorChrome();

  useSidebarPanelKeyboardShortcuts();

  if (previewEnabled) {
    return null;
  }

  return (
    <div className={floatingChromeStyles.anchorTopLeft}>
      <EditorSidePanel
        activePanel={activeLeftPanel}
        onClose={closePanel}
        className={styles.panel}
        style={{
          height: EDITOR_SIDEBAR_PANEL_MAX_HEIGHT,
          maxHeight: EDITOR_SIDEBAR_PANEL_MAX_HEIGHT,
        }}
      />
    </div>
  );
}
