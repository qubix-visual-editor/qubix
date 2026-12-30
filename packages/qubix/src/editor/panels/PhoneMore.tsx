import { t } from "@qubix-editor/locale";
import {
  AppWindow,
  Braces,
  ChevronRight,
  LogOut,
  MonitorSmartphone,
  Users,
  Variable,
} from "lucide-react";

import { useEditorSession } from "../provider/editorSession";

import { PreviewSwitch } from "./Toolbar";

import styles from "./phoneControls.module.css";

import type { ReactNode } from "react";

export function PhoneMore({
  collaboration,
  onClose,
  team,
  setTeam,
}: {
  collaboration: ReactNode;
  onClose?: () => void;
  team: boolean;
  setTeam: (value: boolean) => void;
}) {
  const { api, helpOpen, collapsed } = useEditorSession();
  const visible = helpOpen && !collapsed;

  return (
    <div className={styles.phoneMenu} hidden={!visible && !api.repairing}>
      {visible && !team && !api.repairing && (
        <>
          <div className={styles.more}>
            <div className={styles.preview}>
              <MonitorSmartphone />
              <span>{t("phone.preview")}</span>
              <PreviewSwitch />
            </div>
            {(
              [
                ["modals", AppWindow, t("phone.modals")],
                ["variables", Variable, t("variables.title")],
                ["json", Braces, t("pageJson.title")],
              ] as const
            ).map(([key, Icon, label]) => (
              <button key={key} type="button" onClick={() => api.openTab(key)}>
                <Icon />
                <span>{label}</span>
                <ChevronRight />
              </button>
            ))}
            <button type="button" className={styles.teamLink} onClick={() => setTeam(true)}>
              <Users />
              <span>{t("collaboration.title")}</span>
              <ChevronRight />
            </button>
          </div>
          {onClose && (
            <button type="button" className={styles.exit} onClick={onClose}>
              <LogOut />
              {t("phone.exit")}
            </button>
          )}
        </>
      )}
      <div className={styles.collaboration} hidden={!team && !api.repairing}>
        {collaboration}
      </div>
    </div>
  );
}
