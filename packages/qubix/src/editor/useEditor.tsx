import { t } from "@qubix-editor/locale";
import { Suspense, useState } from "react";

import { useSession } from "./api/useSession";
import { EditorSessionContext } from "./provider/editorSession";
import { useLazyPanel } from "./react/useLazyPanel";

import styles from "./launcher.module.css";

import type { UseEditorOptions } from "./types";

import "./overlayTokens.css";
import "./editor.module.css";
import "./panels/panel.module.css";
import "./panels/phoneControls.module.css";
import "./inspector/inspector.module.css";
import "./ui/color.module.css";
import "./linkTypeIndicators.css";

export function useEditor(options: UseEditorOptions = {}) {
  const Editor = useLazyPanel(() => import("./EmbeddedEditor"));
  const [localActive, setLocalActive] = useState(options.defaultActive ?? false);

  const active = options.active ?? localActive;
  const change = (next: boolean) => {
    if (options.active === undefined) setLocalActive(next);

    options.onActiveChange?.(next);
  };
  const session = useSession(options, active, change);
  const canToggle = options.active === undefined || !!options.onActiveChange;

  const editor = active ? (
    <Suspense
      fallback={
        <div className={styles.launcher} data-qubix-launcher="" role="status">
          {t("embedded.loading")}
        </div>
      }
    >
      <EditorSessionContext.Provider value={session}>
        <Editor options={options} onClose={canToggle ? session.api.close : undefined} />
      </EditorSessionContext.Provider>
    </Suspense>
  ) : canToggle ? (
    <button
      className={styles.launcher}
      data-qubix-launcher=""
      style={options.placement === "top-left" ? { left: 16, right: "auto" } : undefined}
      onClick={session.api.open}
      type="button"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        aria-hidden="true"
      >
        <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z M4 7.5 12 12l8-4.5M12 12v9" />
      </svg>
      {t("embedded.edit")}
    </button>
  ) : null;

  return { editor, ...session.api };
}
