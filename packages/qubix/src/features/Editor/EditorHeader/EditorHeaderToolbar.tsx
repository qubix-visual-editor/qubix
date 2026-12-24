import clsx from "clsx";

import { floatingChromeStyles } from "@/features/Editor/styles";

import { ContextSwitcher } from "./ContextSwitcher";
import { PersistenceControls } from "./PersistenceControls";
import { useContextSwitcher } from "./useContextSwitcher";

import styles from "./EditorHeaderToolbar.module.scss";

export function EditorHeaderToolbar() {
  const contextSwitcher = useContextSwitcher();

  return (
    <div className={clsx(floatingChromeStyles.floatingToolbar, styles.toolbar)}>
      <ContextSwitcher state={contextSwitcher.state} actions={contextSwitcher.actions} />
      <PersistenceControls />
    </div>
  );
}
