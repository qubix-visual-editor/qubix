import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { useUnit } from "effector-react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

import { CharacteristicsSidebar } from "../CharacteristicsSidebar";
import { EditorHeaderToolbar } from "../EditorHeader/EditorHeaderToolbar";
import { EDITOR_INSPECTOR_WIDTH } from "../layoutConstants";
import { $activeModalId, $mode, $previewEnabled, $selectedFrame } from "../models";
import { usePreviewWidth } from "../PreviewArea/PreviewFlowCanvas/PreviewWidthContext";
import { getPreviewWidthLabel } from "../PreviewArea/PreviewFlowCanvas/previewWidthOptions";
import { floatingChromeStyles } from "../styles";

import panelStyles from "./EditorSidePanel/styles.module.scss";

import styles from "./EditorRightChrome.module.scss";

export function EditorRightChrome() {
  const previewEnabled = useUnit($previewEnabled);
  const [activeModalId, selectedFrame, mode] = useUnit([$activeModalId, $selectedFrame, $mode]);
  const { previewWidths } = usePreviewWidth();
  const [bodyExpanded, setBodyExpanded] = useState(true);

  if (previewEnabled) {
    return null;
  }

  const showPageTitle = selectedFrame == null && activeModalId == null;
  const showModalTitle = selectedFrame == null && activeModalId != null;
  const subtitle = selectedFrame ? getPreviewWidthLabel(mode, previewWidths[mode]) : undefined;
  const CollapseIcon = bodyExpanded ? ChevronUp : ChevronDown;
  const collapseLabel = bodyExpanded
    ? t("sidebar.collapseProperties")
    : t("sidebar.expandProperties");

  return (
    <div
      className={floatingChromeStyles.anchorTopRightFull}
      data-editor-chrome
      data-editor-right-chrome
    >
      <div className={styles.stack} style={{ width: EDITOR_INSPECTOR_WIDTH }}>
        <div className={styles.contextCard}>
          <EditorHeaderToolbar />
        </div>
        <div
          className={clsx(
            floatingChromeStyles.floatingSidebarPanel,
            panelStyles.panel,
            styles.panel,
            !bodyExpanded && styles.panelCollapsed,
          )}
        >
          <div className={clsx(panelStyles.header, !bodyExpanded && panelStyles.headerCollapsed)}>
            <div className={panelStyles.headerRow}>
              <h2 className={panelStyles.title}>
                {showPageTitle
                  ? t("sidebar.page")
                  : showModalTitle
                    ? t("sidebar.modal")
                    : t("sidebar.properties")}
              </h2>
              <button
                type="button"
                className={floatingChromeStyles.iconButtonInactive}
                onClick={() => setBodyExpanded((open) => !open)}
                aria-label={collapseLabel}
                aria-expanded={bodyExpanded}
              >
                <CollapseIcon className={styles.collapseIcon} />
              </button>
            </div>
            {subtitle ? <p className={panelStyles.subtitle}>{subtitle}</p> : null}
          </div>
          {bodyExpanded ? (
            <div className={panelStyles.content}>
              <CharacteristicsSidebar />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
