import { t } from "@qubix-editor/locale";
import { Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import { missingPageVariables, variableName, type VariableDraft } from "../../document/variables";
import { useEditorSession } from "../provider/editorSession";

import styles from "./variables.module.css";

type Variables = Record<string, string>;

export default function VariablesPanel() {
  const {
    api: { core },
    environment: { pageConfig: page },
  } = useEditorSession();
  const vars = page.vars ?? {};
  const missing = useMemo(() => missingPageVariables(page), [page]);
  const [draft, setDraft] = useState<VariableDraft>();

  function save(next: VariableDraft) {
    if (core.saveVariable(next) === true) setDraft(undefined);
  }

  function remove(name: string) {
    core.removeVariable(name);
  }

  return (
    <section className={styles.variables}>
      <header>
        <strong>{t("variables.title")}</strong>
        {!draft && (
          <button type="button" onClick={() => setDraft({ name: "", value: "" })}>
            <Plus />
            {t("variables.add")}
          </button>
        )}
      </header>
      {draft && (
        <VariableForm
          initial={draft}
          vars={vars}
          onSave={save}
          onCancel={() => setDraft(undefined)}
        />
      )}
      <VariableList
        vars={vars}
        missing={missing}
        disabled={!!draft}
        onEdit={setDraft}
        onRemove={remove}
      />
    </section>
  );
}

type FormProps = {
  initial: VariableDraft;
  vars: Variables;
  onSave: (draft: VariableDraft) => void;
  onCancel: () => void;
};

function VariableForm({ initial, vars, onSave, onCancel }: FormProps) {
  const [name, setName] = useState(initial.name);
  const [value, setValue] = useState(initial.value);
  const key = name.trim();
  const conflict = key !== initial.original && Object.hasOwn(vars, key);
  const valid = variableName.test(key) && !conflict;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();

        if (valid) onSave({ ...initial, name: key, value });
      }}
    >
      <label>
        {t("variables.key")}
        <input
          autoFocus={!initial.name}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      {key && !valid && (
        <small role="alert">{t(conflict ? "variables.duplicate" : "variables.invalid")}</small>
      )}
      <label>
        {t("variables.value")}
        <textarea
          autoFocus={!!initial.name}
          rows={2}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      </label>
      <div>
        <button type="button" onClick={onCancel}>
          {t("variables.cancel")}
        </button>
        <button type="submit" disabled={!valid}>
          {t("variables.apply")}
        </button>
      </div>
    </form>
  );
}

type ListProps = {
  vars: Variables;
  missing: Map<string, number>;
  disabled: boolean;
  onEdit: (draft: VariableDraft) => void;
  onRemove: (name: string) => void;
};

function VariableList({ vars, missing, disabled, onEdit, onRemove }: ListProps) {
  return (
    <>
      {Object.entries(vars).map(([key, value]) => (
        <div key={key}>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onEdit({ original: key, name: key, value })}
          >
            <strong>{key}</strong>
            <span>{value}</span>
          </button>
          <button
            type="button"
            disabled={disabled}
            aria-label={t("context.deleteAria", { id: key })}
            onClick={() => onRemove(key)}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      {missing.size > 0 && (
        <>
          <header>
            <strong>
              {t("variables.missing")} ({missing.size})
            </strong>
          </header>
          {Array.from(missing, ([key, count]) => (
            <div key={key}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onEdit({ name: key, value: "" })}
              >
                <strong className={styles.error}>{key}</strong>
                <span>{t("variables.uses", { count })}</span>
                <Plus />
              </button>
            </div>
          ))}
        </>
      )}
    </>
  );
}
