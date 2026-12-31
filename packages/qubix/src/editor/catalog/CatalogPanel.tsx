import { t } from "@qubix-editor/locale";
import { useState } from "react";

import { SearchField } from "../ui/SearchField";

import cards from "./catalog.module.css";

import styles from "../editor.module.css";

import type { CatalogTemplate } from "../../runtime/publicCatalogTypes";
import type { QubixNode } from "../../validation";
import type { StartDrag } from "../dnd/useDrag";
import type { EmbeddedEnvironment } from "../provider/context";

export default function CatalogPanel({
  environment,
  onInsert,
  start,
  onTemplate,
}: {
  environment: EmbeddedEnvironment;
  start: StartDrag;
  onInsert: (type: string) => void;
  onTemplate: (template: CatalogTemplate<QubixNode>) => void;
}) {
  const [query, setQuery] = useState("");

  const matches = (value: string) =>
    value.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
  const groups = (
    environment.catalogGroups ?? [{ title: "Components", catalog: environment.resolvedCatalog }]
  )
    .map((group) => ({
      ...group,
      catalog: group.catalog.filter(({ editor }) =>
        matches(`${editor.name} ${editor.description}`),
      ),
    }))
    .filter((group) => group.catalog.length);
  const templates = environment.templates?.filter(({ title }) => matches(title)) ?? [];

  return (
    <>
      <SearchField placeholder={t("embedded.search")} value={query} onChange={setQuery} />
      {groups.map(({ title, catalog }) => (
        <details key={title} open>
          <summary className={styles.sectionTitle}>{title}</summary>
          <div className={cards.catalog}>
            {catalog.map(({ type, editor }) => (
              <button
                type="button"
                key={type}
                title={editor.description ?? editor.name}
                onPointerDown={(e) =>
                  start(e, { type: "component", componentType: type }, editor.name)
                }
                onClick={() => onInsert(type)}
              >
                <span className={cards.itemIcon} aria-hidden="true">
                  {editor.layerIcon}
                </span>
                <span>
                  <strong>{editor.name}</strong>
                  {editor.description && <small>{editor.description}</small>}
                </span>
              </button>
            ))}
          </div>
        </details>
      ))}
      {!!templates.length && (
        <section>
          <h3 className={styles.sectionTitle}>{t("embedded.templates")}</h3>
          <div className={cards.catalog}>
            {templates.map((template) => (
              <button key={template.id} type="button" onClick={() => onTemplate(template)}>
                <span>
                  {template.previewUrl && (
                    <img alt="" src={template.previewUrl} loading="lazy" draggable={false} />
                  )}
                  <strong>{template.title}</strong>
                  {template.description && <small>{template.description}</small>}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
      {!groups.length && !templates.length && <p>{t("embedded.none")}</p>}
    </>
  );
}
