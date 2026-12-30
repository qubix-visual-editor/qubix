import { t } from "@qubix-editor/locale";
import {
  AppWindow,
  Box,
  Keyboard,
  Layers,
  LayoutGrid,
  Minus,
  Plus,
  Variable,
  X,
} from "lucide-react";

import { useEditorSession } from "../provider/editorSession";

import styles from "./panel.module.css";

import type { usePlacement } from "./usePlacement";
import type { EditorTab } from "../types";

type Props = {
  handle: ReturnType<typeof usePlacement>["handle"];
  movable: boolean;
  tab: EditorTab;
  onClose?: () => void;
};

export function DesktopHeader({ handle, movable, tab, onClose }: Props) {
  const { api, helpOpen, toggleHelp, collapsed, collapse } = useEditorSession();
  const tabs = [
    ["edit", Box, t("embedded.properties")],
    ["layers", Layers, t("embedded.layers")],
    ["components", LayoutGrid, t("embedded.components")],
    ["modals", AppWindow, t("embedded.modals")],
    ["variables", Variable, t("variables.title")],
  ] as const;

  return (
    <header {...handle} className={styles.header} data-movable={movable}>
      <nav className={styles.tabs} aria-label={t("embedded.edit")}>
        {tabs.map(([key, Icon, label]) => (
          <button
            key={key}
            type="button"
            title={label}
            aria-label={label}
            aria-current={tab === key || undefined}
            onClick={() => api.openTab(key)}
          >
            <Icon />
            {key === "edit" && <span className={styles.propertiesLabel}>{label}</span>}
          </button>
        ))}
        <button
          type="button"
          className={styles.jsonTab}
          title={t("pageJson.title")}
          aria-current={tab === "json" ? true : undefined}
          onClick={() => api.openTab("json")}
        >
          JSON
        </button>
      </nav>
      <button
        type="button"
        title={t("sidebar.keyboardShortcuts")}
        aria-label={t("sidebar.keyboardShortcuts")}
        aria-pressed={helpOpen}
        onClick={() => toggleHelp()}
      >
        <Keyboard />
      </button>
      <button
        type="button"
        title={collapsed ? t("embedded.expand") : t("embedded.collapse")}
        onClick={() => collapse(!collapsed)}
      >
        {collapsed ? <Plus /> : <Minus />}
      </button>
      {onClose ? (
        <button
          type="button"
          title={t("embedded.close")}
          aria-label={t("embedded.close")}
          onClick={onClose}
        >
          <X />
        </button>
      ) : null}
    </header>
  );
}
