import { t } from "@qubix-editor/locale";
import { Monitor, Redo2, Save, Smartphone, Undo2, Upload } from "lucide-react";

import { modifierLabel, shortcutTitle } from "../hotkeys/keys";
import { useEditorSession } from "../provider/editorSession";

import styles from "../editor.module.css";

export function PreviewSwitch() {
  const {
    environment: { preview, mode = "desktop", setPreview },
  } = useEditorSession();
  const desired = preview ?? mode;

  return (
    <div className={styles.segment}>
      <button
        type="button"
        title={t("embedded.desktop")}
        aria-pressed={desired === "desktop"}
        onClick={() => setPreview("desktop")}
      >
        <Monitor />
      </button>
      <button
        type="button"
        title={t("embedded.mobile")}
        aria-pressed={desired === "mobile"}
        onClick={() => setPreview("mobile")}
      >
        <Smartphone />
      </button>
    </div>
  );
}

export function Toolbar() {
  const {
    phone,
    environment: { persistence },
    api: { undo, redo, canUndo, canRedo, save, isSaving },
    persist,
  } = useEditorSession();
  const mod = modifierLabel();

  return (
    <div
      className={styles.toolbar}
      data-compact={phone ? "" : undefined}
      role="group"
      aria-label={t("embedded.edit")}
    >
      <div className={styles.toolbarGroup}>
        <button
          type="button"
          title={shortcutTitle(t("embedded.undo"), `${mod}+Z`)}
          disabled={!canUndo}
          onClick={() => undo()}
        >
          <Undo2 />
        </button>
        <button
          type="button"
          title={shortcutTitle(t("embedded.redo"), `${mod}+Shift+Z`)}
          disabled={!canRedo}
          onClick={() => redo()}
        >
          <Redo2 />
        </button>
      </div>
      {!phone && <PreviewSwitch />}
      <div className={styles.toolbarActions}>
        {persistence?.onSaveDraft && (
          <button
            type="button"
            className={styles.save}
            title={t("embedded.save")}
            aria-label={t("embedded.save")}
            disabled={isSaving}
            onClick={() => void save()}
          >
            <Save />
            <span className={styles.saveLabel}>{t("embedded.save")}</span>
            <span className={styles.saveShort}>{t("embedded.saveShort")}</span>
          </button>
        )}
        {persistence?.onPublish && (
          <button
            type="button"
            data-publish=""
            className={styles.publish}
            title={t("embedded.publish")}
            disabled={isSaving}
            onClick={() => void persist("onPublish")}
          >
            <Upload />
          </button>
        )}
      </div>
    </div>
  );
}
