import { Kbd, Tooltip } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { FileJson, Keyboard } from "lucide-react";

import { useEditorChrome } from "../../../EditorChromeContext";
import { formatShortcutsHelpShortcut } from "../../../Sidebar/shortcutsHelpHotkeys";
import { formatSidebarShortcut } from "../../../Sidebar/sidebarPanelShortcuts";
import { floatingChromeStyles } from "../../../styles";

import styles from "./styles.module.scss";

function TooltipWithShortcut({ label, shortcut }: { label: string; shortcut: string }) {
  return (
    <div className={styles.tooltipContent}>
      <span>{label}</span>
      <Kbd>{shortcut}</Kbd>
    </div>
  );
}

export function ChromeToolbarButtons() {
  const { activeLeftPanel, togglePanel, shortcutsHelpOpen, toggleShortcutsHelp } =
    useEditorChrome();

  const configLabel = t("sidebar.pageConfiguration");
  const shortcutsLabel = t("sidebar.keyboardShortcuts");
  const configActive = activeLeftPanel === "config";

  return (
    <div className={styles.root}>
      <Tooltip delay={300}>
        <Tooltip.Trigger>
          <button
            type="button"
            className={clsx(
              floatingChromeStyles.iconButton,
              configActive
                ? floatingChromeStyles.iconButtonActive
                : floatingChromeStyles.iconButtonInactive,
            )}
            onClick={() => togglePanel("config")}
            aria-label={configLabel}
            aria-pressed={configActive}
          >
            <FileJson className={styles.icon} />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Content>
          <TooltipWithShortcut label={configLabel} shortcut={formatSidebarShortcut("config")} />
        </Tooltip.Content>
      </Tooltip>

      <Tooltip delay={300}>
        <Tooltip.Trigger>
          <button
            type="button"
            className={clsx(
              floatingChromeStyles.iconButton,
              shortcutsHelpOpen
                ? floatingChromeStyles.iconButtonActive
                : floatingChromeStyles.iconButtonInactive,
            )}
            onClick={toggleShortcutsHelp}
            aria-label={shortcutsLabel}
            aria-pressed={shortcutsHelpOpen}
          >
            <Keyboard className={styles.icon} />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Content>
          <TooltipWithShortcut label={shortcutsLabel} shortcut={formatShortcutsHelpShortcut()} />
        </Tooltip.Content>
      </Tooltip>
    </div>
  );
}
