import { t } from "@qubix-editor/locale";
import { printParseErrorCode, visit } from "jsonc-parser";
import { CircleAlert, CircleCheck, Copy, FileJson2 } from "lucide-react";
import { useMemo, useState } from "react";

import { useEditorSession } from "../provider/editorSession";

import styles from "./json.module.css";

import type { Session } from "../api/useSession";

export type JsonDraft = { base: string; text: string };

type Props = {
  draft?: JsonDraft;
  setDraft: (draft?: JsonDraft) => void;
};

type Issue = { path: string; message: string };

function validateJson(text: string, validate: Session["environment"]["validateConfig"]) {
  let input: Parameters<typeof validate>[0];

  try {
    input = JSON.parse(text);
  } catch (error) {
    const errors: Issue[] = [];

    visit(
      text,
      {
        onError(code, _offset, _length, line, column) {
          const name = printParseErrorCode(code);

          errors.push({
            path: t("pageJson.position", { line: line + 1, column: column + 1 }),
            message:
              name === "<unknown ParseErrorCode>" ? t("pageJson.syntax") : t(`pageJson.${name}`),
          });
        },
      },
      { disallowComments: true, allowTrailingComma: false },
    );

    if (!errors.length) {
      errors.push({ path: "$", message: error instanceof Error ? error.message : String(error) });
    }

    return { errors, syntax: true };
  }

  const result = validate(input);

  if (result.success) return { data: result.data };

  const errors = result.error.issues.map(({ path, message }) => ({
    path: formatPath(path),
    message,
  }));

  return { errors, syntax: false };
}

function formatPath(path: PropertyKey[]) {
  return (
    path
      .map((key, index) => {
        if (typeof key === "number") return `[${key}]`;

        const name = String(key);

        if (!/^[\w$-]+$/.test(name)) return `[${JSON.stringify(name)}]`;

        return index ? `.${name}` : name;
      })
      .join("") || "$"
  );
}

export default function JsonPanel({ draft, setDraft }: Props) {
  const {
    api: { core },
    environment: { pageConfig, validateConfig, openedModalId },
    select,
    closeModal,
  } = useEditorSession();
  const current = useMemo(() => JSON.stringify(pageConfig, null, 2), [pageConfig]);
  const text = draft?.text ?? current;
  const result = useMemo(() => validateJson(text, validateConfig), [text, validateConfig]);
  const [copyStatus, setCopyStatus] = useState<{ text: string; message: string }>();

  function edit(value: string) {
    setCopyStatus(undefined);
    setDraft(value === current ? undefined : { base: draft?.base ?? current, text: value });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus({ text, message: t("pageJson.copied") });
    } catch {
      setCopyStatus({ text, message: t("pageJson.copyFailed") });
    }
  }

  function apply() {
    if (!result.data || !draft) return;

    if (draft.base !== current && !window.confirm(t("pageJson.overwrite"))) return;

    if (JSON.stringify(result.data, null, 2) === current) {
      edit(current);

      return;
    }

    if (core.applyConfig(result.data) !== true) return;

    select(undefined);

    if (openedModalId && !result.data.modals[openedModalId]) closeModal();

    setDraft();
    setCopyStatus(undefined);
  }

  return (
    <div className={styles.panel}>
      <div className={styles.heading}>
        <span>
          <FileJson2 aria-hidden="true" />
          {t("pageJson.title")}
        </span>
        <button type="button" onClick={() => void copy()}>
          <Copy aria-hidden="true" />
          {t("pageJson.copy")}
        </button>
      </div>
      {copyStatus?.text === text && (
        <p className={styles.feedback} role="status">
          {copyStatus.message}
        </p>
      )}
      <textarea
        aria-label={t("pageJson.title")}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        wrap="off"
        value={text}
        onChange={(event) => edit(event.target.value)}
      />
      <div className={styles.footer}>
        {result.errors ? (
          <div className={styles.result} role="alert">
            <strong>
              <CircleAlert aria-hidden="true" size={15} />
              {result.syntax && `${t("pageJson.syntax")} · `}
              {t("pageJson.errors", { count: result.errors.length })}
            </strong>
            <ol>
              {result.errors.map(({ path, message }, index) => (
                <li key={index}>
                  <code>{path}</code> {message}
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <p className={styles.valid} role="status">
            <CircleCheck aria-hidden="true" size={15} />
            {t("pageJson.valid")}
          </p>
        )}
        <div className={styles.actions}>
          <button type="button" onClick={() => edit(current)} disabled={!draft}>
            {t("embedded.reset")}
          </button>
          <button
            type="button"
            className={styles.apply}
            disabled={!draft || !result.data}
            onClick={apply}
          >
            {t("pageJson.apply")}
          </button>
        </div>
      </div>
    </div>
  );
}
