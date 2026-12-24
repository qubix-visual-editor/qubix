import { Alert, Button, TextArea } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { useUnit } from "effector-react";
import { type KeyboardEvent, useMemo, useState } from "react";
import * as z from "zod/mini";

import { useEditorRuntime } from "@/shared/editorApiContext";
import { type PageConfig } from "@/validation";

import { $pageConfig, pageConfigSettled } from "../../models";
import { prepareEditorPageConfig } from "../../models/editorPageConfig";

import styles from "./styles.module.scss";

type ValidationSuccess = {
  type: "success";
  data: PageConfig;
};

type ValidationError = {
  type: "error";
  errors: Array<{ path: string; message: string }>;
};

type ValidationOutcome = ValidationSuccess | ValidationError;

function serializePageConfig(config: PageConfig): string {
  return JSON.stringify(config, null, 2);
}

function isSubmitHotkey(event: KeyboardEvent<HTMLTextAreaElement>): boolean {
  return (event.metaKey || event.ctrlKey) && event.key === "Enter";
}

function formatZodError(error: z.core.$ZodError): Array<{ path: string; message: string }> {
  return error.issues.map((issue) => {
    const path =
      issue.path.length > 0
        ? issue.path
            .map((part) => (typeof part === "number" ? `[${part}]` : String(part)))
            .join(".")
        : "root";

    return { path, message: issue.message };
  });
}

function parseAndValidateConfigText(
  text: string,
  schema: z.ZodMiniType<PageConfig>,
): ValidationOutcome {
  try {
    const parsedData: unknown = JSON.parse(text);
    const result = schema.safeParse(parsedData);

    if (result.success) {
      return {
        type: "success",
        data: result.data as PageConfig,
      };
    }

    return {
      type: "error",
      errors: formatZodError(result.error),
    };
  } catch (parseError) {
    return {
      type: "error",
      errors: [
        {
          path: "root",
          message: t("pageConfig.jsonParseError", {
            message:
              parseError instanceof Error ? parseError.message : t("pageConfig.unknownError"),
          }),
        },
      ],
    };
  }
}

function isSemanticallyChanged(initial: string, current: string): boolean {
  if (initial === current) {
    return false;
  }

  try {
    return JSON.stringify(JSON.parse(initial)) !== JSON.stringify(JSON.parse(current));
  } catch {
    return current !== initial;
  }
}

function renderValidationErrors(result: ValidationOutcome | null) {
  if (!result || result.type !== "error") {
    return null;
  }

  return (
    <Alert status="danger">
      <Alert.Content>
        <Alert.Title>{t("pageConfig.errorsFound", { count: result.errors.length })}</Alert.Title>
        <Alert.Description>
          <div className={styles.errorList}>
            {result.errors.map((error, index) => (
              <div key={index} className={styles.errorRow}>
                <span className={styles.errorIndex}>{index + 1}.</span>
                <span className={styles.errorPath}>{error.path}</span>
                <span className={styles.errorMessage}>{error.message}</span>
              </div>
            ))}
          </div>
        </Alert.Description>
      </Alert.Content>
    </Alert>
  );
}

export function PageConfigPanelContent() {
  const config = useUnit($pageConfig);
  const onUpdate = useUnit(pageConfigSettled);
  const { schemas } = useEditorRuntime();

  const [copied, setCopied] = useState(false);
  const [configEditText, setConfigEditText] = useState(() => serializePageConfig(config));
  const [initialConfigText, setInitialConfigText] = useState(() => serializePageConfig(config));

  const isConfigChanged = useMemo(
    () => isSemanticallyChanged(initialConfigText, configEditText),
    [configEditText, initialConfigText],
  );

  const configEditValidation = useMemo(() => {
    if (!isConfigChanged) {
      return null;
    }

    return parseAndValidateConfigText(configEditText, schemas.pageConfigSchema);
  }, [configEditText, isConfigChanged, schemas.pageConfigSchema]);

  const editorSummary = useMemo(() => {
    try {
      const parsed = JSON.parse(configEditText) as PageConfig;
      return {
        version: parsed.version ?? "—",
        blocks: Array.isArray(parsed.blocks) ? parsed.blocks.length : 0,
      };
    } catch {
      return null;
    }
  }, [configEditText]);

  const isConfigValid = configEditValidation?.type === "success";
  const showApplyButton = Boolean(isConfigChanged && isConfigValid);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(JSON.parse(configEditText), null, 0));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
    }
  };

  const handleDownload = () => {
    const fileName = `page-config-${Date.now()}.json`;
    const blob = new Blob([configEditText], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleApply = () => {
    if (configEditValidation?.type !== "success") {
      return;
    }

    const nextConfig = prepareEditorPageConfig(configEditValidation.data);
    onUpdate(nextConfig);
    const text = serializePageConfig(nextConfig);
    setConfigEditText(text);
    setInitialConfigText(text);
  };

  const handleConfigFormat = () => {
    if (!configEditText.trim()) {
      return;
    }

    try {
      const parsedData: unknown = JSON.parse(configEditText);
      setConfigEditText(JSON.stringify(parsedData, null, 2));
    } catch {
      // Error will be shown via configEditValidation
    }
  };

  const handleConfigTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (isSubmitHotkey(event) && showApplyButton) {
      event.preventDefault();
      handleApply();
    }
  };

  return (
    <div className={styles.root}>
      <div className={styles.panelBody}>
        <div className={styles.summaryRow}>
          {editorSummary ? (
            <>
              <span>v{editorSummary.version}</span>
              <span aria-hidden>·</span>
              <span>
                {editorSummary.blocks === 1
                  ? t("pageConfig.blocksOne", { n: editorSummary.blocks })
                  : t("pageConfig.blocksMany", { n: editorSummary.blocks })}
              </span>
              <span aria-hidden>·</span>
            </>
          ) : null}
          <span>{t("pageConfig.chars", { n: configEditText.length.toLocaleString() })}</span>
          {isConfigChanged ? (
            <>
              <span aria-hidden>·</span>
              <span className={isConfigValid ? styles.summaryReady : styles.summaryUnsaved}>
                {isConfigValid ? t("pageConfig.readyToApply") : t("pageConfig.unsavedChanges")}
              </span>
            </>
          ) : null}
        </div>
        <TextArea
          value={configEditText}
          onChange={(event) => setConfigEditText(event.target.value)}
          onKeyDown={handleConfigTextareaKeyDown}
          className={styles.textarea}
        />
        <div className={styles.footer}>
          <div className={styles.footerActions}>
            <Button variant="secondary" onPress={handleCopy} size="sm">
              {copied ? t("pageConfig.copied") : t("pageConfig.copy")}
            </Button>
            <Button variant="secondary" onPress={handleDownload} size="sm">
              {t("pageConfig.download")}
            </Button>
          </div>
          <div className={styles.footerActions}>
            <Button
              variant="secondary"
              onPress={handleConfigFormat}
              isDisabled={!configEditText.trim()}
              size="sm"
            >
              {t("pageConfig.format")}
            </Button>
            {showApplyButton ? (
              <Button variant="primary" onPress={handleApply} size="sm">
                {t("pageConfig.applyChanges")}
              </Button>
            ) : null}
          </div>
        </div>
        {renderValidationErrors(configEditValidation)}
      </div>
    </div>
  );
}
