import "../overlayTokens.css";
import "../inspectorHero.css";
import { t } from "@qubix-editor/locale";
import { useState } from "react";

import { LayoutFields, type Patch } from "./LayoutFields";
import { SchemaFields } from "./SchemaFields";
import { StyleFields } from "./styles/StyleFields";
import ui from "./styles/styles.module.css";

import styles from "../editor.module.css";

import type { Values } from "./fieldValues";
import type { QubixNode } from "../../validation";
import type { EmbeddedEnvironment } from "../provider/context";

export default function PropertiesPanel({
  block,
  environment,
  onPatch,
  styleBlockTypes = ["box"],
  showStyles,
  onTab,
}: {
  block: QubixNode;
  environment: EmbeddedEnvironment;
  onPatch: Patch;
  styleBlockTypes?: readonly string[];
  showStyles?: boolean;
  onTab?: (styles: boolean) => void;
}) {
  const [local, set] = useState(false);

  const enabled = styleBlockTypes.includes(block.type);
  const active = enabled && (showStyles ?? local);

  const [draft, setDraft] = useState<Values>({});

  const item = environment.resolvedCatalog.find(({ type }) => type === block.type);

  if (!item) {
    return null;
  }

  function write(key: string, value: unknown) {
    const valid = onPatch({ props: { [key]: value } });

    setDraft((previous) => {
      const next = { ...previous };

      if (valid) {
        delete next[key];
      } else {
        next[key] = value;
      }

      return next;
    });
  }

  return (
    <div className={styles.inspector} data-inspector="" data-theme="light">
      {enabled && (
        <div className={ui.tabs}>
          {[t("styles.base"), t("styles.styles")].map((name, i) => (
            <button
              type="button"
              key={name}
              aria-pressed={Boolean(i) === active}
              onClick={() => (onTab ?? set)(Boolean(i))}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      {active ? (
        <StyleFields styles={block.styles} environment={environment} onPatch={onPatch} />
      ) : (
        <>
          <details open>
            <summary>{t("embedded.content")}</summary>
            <div className={styles.fields}>
              <SchemaFields
                schema={item.schema}
                renderers={item.editor?.fields}
                block={block}
                environment={environment}
                onPatch={onPatch}
                values={{ ...block.props, ...draft }}
                write={write}
                draft={draft}
              />
            </div>
          </details>
          <LayoutFields block={block} environment={environment} onPatch={onPatch} />
        </>
      )}
    </div>
  );
}
