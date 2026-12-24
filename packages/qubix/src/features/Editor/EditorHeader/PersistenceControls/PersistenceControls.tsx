import { toast } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { useUnit } from "effector-react";
import { useState } from "react";

import { $pageConfig } from "@/features/Editor/models";

import { useEditorApi, useEditorRuntime } from "@/shared/editorApiContext";
import { type PageConfig } from "@/validation";
import { createPageConfigSchema } from "@/validation";

import styles from "./styles.module.scss";

type PersistState = "idle" | "saving" | "publishing";

function validateCurrentConfig(
  pageConfig: PageConfig,
  validationSchema: ReturnType<typeof createPageConfigSchema>["pageConfigSchema"],
): PageConfig | null {
  const result = validationSchema.safeParse(pageConfig);

  if (!result.success) {
    toast.danger(t("persistence.invalidConfigTitle"), {
      description: t("persistence.invalidConfigDescription"),
    });
    return null;
  }

  return result.data as PageConfig;
}

export function PersistenceControls() {
  const { persistence } = useEditorApi();
  const pageConfig = useUnit($pageConfig);
  const { schemas } = useEditorRuntime();
  const [state, setState] = useState<PersistState>("idle");

  if (!persistence?.onSaveDraft && !persistence?.onPublish) {
    return null;
  }

  const isBusy = state !== "idle";

  const handleSave = async () => {
    if (!persistence?.onSaveDraft || isBusy) {
      return;
    }

    const config = validateCurrentConfig(pageConfig, schemas.pageConfigSchema);

    if (!config) {
      return;
    }

    setState("saving");

    try {
      await persistence.onSaveDraft(config);
      toast.success(t("persistence.draftSavedTitle"), {
        description: t("persistence.draftSavedDescription"),
      });
    } catch (error) {
      toast.danger(t("persistence.saveFailedTitle"), {
        description: error instanceof Error ? error.message : t("persistence.unknownError"),
      });
    } finally {
      setState("idle");
    }
  };

  const handlePublish = async () => {
    if (!persistence?.onPublish || isBusy) {
      return;
    }

    const config = validateCurrentConfig(pageConfig, schemas.pageConfigSchema);

    if (!config) {
      return;
    }

    setState("publishing");

    try {
      await persistence.onPublish(config);
      toast.success(t("persistence.publishSuccessTitle"), {
        description: t("persistence.publishSuccessDescription"),
      });
    } catch (error) {
      toast.danger(t("persistence.publishFailedTitle"), {
        description: error instanceof Error ? error.message : t("persistence.unknownError"),
      });
    } finally {
      setState("idle");
    }
  };

  return (
    <div className={styles.root}>
      {persistence.onSaveDraft ? (
        <button
          type="button"
          className={clsx(styles.button, styles.saveButton)}
          disabled={isBusy}
          onClick={() => void handleSave()}
        >
          {state === "saving" ? t("persistence.saving") : t("persistence.save")}
        </button>
      ) : null}
      {persistence.onPublish ? (
        <button
          type="button"
          className={clsx(styles.button, styles.publishButton)}
          disabled={isBusy}
          onClick={() => void handlePublish()}
        >
          {state === "publishing" ? t("persistence.publishing") : t("persistence.publish")}
        </button>
      ) : null}
    </div>
  );
}
