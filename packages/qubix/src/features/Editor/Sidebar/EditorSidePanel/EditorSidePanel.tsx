import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { X } from "lucide-react";
import { useDefaultLayout } from "react-resizable-panels";

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/shared/ui/resizable";

import {
  EDITOR_SIDEBAR_PANEL_CONTENT_BOTTOM_GAP,
  getSidebarPanelWidth,
  type LeftSidebarPanelKey,
} from "../../layoutConstants";
import { floatingChromeStyles } from "../../styles";
import { ComponentsList } from "../ComponentsList";
import { LayersList, useExpandState } from "../LayersList";
import { PageConfigPanelContent } from "../PageConfigPanel";

import styles from "./styles.module.scss";

const LAYERS_COMPONENTS_LAYOUT_ID = "editor-sidebar-layers-components";

function getPanelTitle(panel: LeftSidebarPanelKey): string {
  switch (panel) {
    case "layers":
      return t("sidebar.layers");
    case "config":
      return t("sidebar.pageConfiguration");
  }
}

function LayersComponentsSplit({
  collapsedIds,
  onToggleExpand,
}: {
  collapsedIds: Set<string>;
  onToggleExpand: (id: string) => void;
}) {
  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: LAYERS_COMPONENTS_LAYOUT_ID,
    panelIds: ["layers", "components"],
  });

  return (
    <ResizablePanelGroup
      id={LAYERS_COMPONENTS_LAYOUT_ID}
      orientation="vertical"
      className={styles.splitGroup}
      defaultLayout={defaultLayout}
      onLayoutChanged={onLayoutChanged}
    >
      <ResizablePanel id="layers" defaultSize="50%" minSize="20%">
        <div className={styles.splitPane}>
          <div
            className={styles.splitPaneScroll}
            style={{ paddingBottom: EDITOR_SIDEBAR_PANEL_CONTENT_BOTTOM_GAP }}
          >
            <LayersList collapsedIds={collapsedIds} onToggleExpand={onToggleExpand} />
          </div>
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel id="components" defaultSize="50%" minSize="20%">
        <div className={styles.splitPane}>
          <div className={styles.splitPaneHeader}>
            <span className={styles.splitPaneTitle}>{t("sidebar.components")}</span>
          </div>
          <div
            className={styles.splitPaneScroll}
            style={{ paddingBottom: EDITOR_SIDEBAR_PANEL_CONTENT_BOTTOM_GAP }}
          >
            <ComponentsList />
          </div>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}

export function EditorSidePanel({
  activePanel,
  onClose,
  className,
  style,
}: {
  activePanel: LeftSidebarPanelKey;
  onClose: () => void;
  className?: string;
  style?: React.CSSProperties;
}) {
  const title = getPanelTitle(activePanel);
  const subtitle = activePanel === "config" ? t("sidebar.configSubtitle") : undefined;
  const { collapsedIds, toggleExpanded } = useExpandState();

  return (
    <div
      className={clsx(floatingChromeStyles.floatingSidebarPanel, styles.panel, className)}
      style={{ width: getSidebarPanelWidth(activePanel), ...style }}
    >
      <div className={styles.header}>
        <div className={styles.headerRow}>
          <h2 className={styles.title}>{title}</h2>
          <div className={styles.headerActions}>
            {activePanel !== "layers" ? (
              <button
                type="button"
                className={floatingChromeStyles.iconButtonInactive}
                onClick={onClose}
                aria-label={t("sidebar.closePanel")}
              >
                <X className={styles.closeIcon} />
              </button>
            ) : null}
          </div>
        </div>
        {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
      </div>
      <div className={styles.content}>
        {activePanel === "layers" && (
          <LayersComponentsSplit collapsedIds={collapsedIds} onToggleExpand={toggleExpanded} />
        )}
        {activePanel === "config" && <PageConfigPanelContent />}
      </div>
    </div>
  );
}
