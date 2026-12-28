import { t } from "@qubix-editor/locale";
import { useRef, useState } from "react";

import type { EmbeddedEnvironment } from "../provider/context";

export function usePersistence(
  environment: EmbeddedEnvironment,
  setNotice: (message: string) => void,
  getConfig: () => EmbeddedEnvironment["pageConfig"],
  disabled = false,
) {
  const [isSaving, setSaving] = useState(false);
  const busy = useRef(false);

  const persist = async (kind: "onSaveDraft" | "onPublish") => {
    const callback = environment.persistence?.[kind];

    if (disabled || !callback || busy.current) {
      return;
    }

    busy.current = true;
    setSaving(true);
    setNotice("");

    try {
      await callback(getConfig());
      setNotice(kind === "onPublish" ? t("embedded.published") : t("embedded.saved"));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : t("embedded.failed"));
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  return { persist, isSaving };
}
