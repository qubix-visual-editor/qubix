import { t } from "@qubix-editor/locale";
import {
  ChevronDown,
  CornerDownRight,
  Layers,
  LayoutTemplate,
  PanelTop,
  Plus,
  Search,
  X,
} from "lucide-react";
import { useState } from "react";

import { useEditorSession } from "../provider/editorSession";
import { PhoneDestination } from "../ui/PhoneDestination";
import { useDestination } from "../ui/useDestination";

import { blockLabel } from "./phoneLabel";

import styles from "./phoneCatalog.module.css";

import type { Commands } from "../commands/createCommands";

export default function PhoneCatalog({ onTemplate }: { onTemplate: Commands["insertTemplate"] }) {
  const { environment, api, selectBlock, collapse, setNotice } = useEditorSession();
  const destination = useDestination();
  const { target, label } = destination;
  const [templatesOpen, showTemplates] = useState(false);
  const [search, setSearch] = useState<string>();
  const query = search?.trim().toLocaleLowerCase() ?? "";
  const matches = (...parts: (string | undefined)[]) =>
    parts.join(" ").toLocaleLowerCase().includes(query);
  const templates = environment.templates ?? [];
  const groups = environment.catalogGroups ?? [{ title: "", catalog: environment.resolvedCatalog }];
  const results = groups
    .map(({ title, catalog }) => ({
      title: title === "Custom" ? t("phone.custom") : title === "Basic" ? "" : title,
      catalog: catalog.filter(({ type, editor }) =>
        matches(
          blockLabel(type, editor.name),
          editor.name,
          editor.description,
          type,
          type === "richText" ? t("phone.plain") : undefined,
        ),
      ),
      compact: catalog.every(({ type }) => ["box", "text", "richText", "image"].includes(type)),
    }))
    .filter((group) => group.catalog.length);
  const sections = templates.filter((item) => matches(item.title, item.description));
  const blocks = search !== undefined || !templatesOpen;
  const showSections = search !== undefined || templatesOpen;
  const empty = !(blocks && results.length) && !(showSections && sections.length);
  function insert(type: string) {
    const result = api.core.drop({ type: "component", componentType: type }, target);
    if (typeof result === "string") {
      selectBlock(result);
      collapse(true);
    } else setNotice(result.error.message);
  }
  return (
    <div className={styles.catalog} data-templates={!blocks ? "" : undefined}>
      <div className={styles.switcher}>
        {search === undefined ? (
          <>
            <button
              type="button"
              aria-pressed={!templatesOpen}
              onClick={() => showTemplates(false)}
            >
              {t("phone.blocks")}
            </button>
            {!!templates.length && (
              <button
                type="button"
                aria-pressed={templatesOpen}
                onClick={() => showTemplates(true)}
              >
                {t("embedded.templates")}
              </button>
            )}
            <button type="button" aria-label={t("embedded.search")} onClick={() => setSearch("")}>
              <Search />
            </button>
          </>
        ) : (
          <>
            <label className={styles.search}>
              <Search />
              <input
                autoFocus
                type="search"
                value={search}
                placeholder={t("phone.search")}
                aria-label={t("phone.search")}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.stopPropagation();
                    setSearch(undefined);
                  }
                }}
              />
            </label>
            <button
              type="button"
              aria-label={t("phone.cancel")}
              onClick={() => setSearch(undefined)}
            >
              <X />
            </button>
          </>
        )}
      </div>
      <div
        className={styles.results}
        key={search === undefined ? String(templatesOpen) : "search-" + query}
      >
        {blocks &&
          results.map(({ title, catalog, compact }, index) => (
            <section key={index}>
              {title && <h3>{title}</h3>}
              <div className={compact ? styles.grid : styles.list}>
                {catalog.map(({ type, editor }) => (
                  <button
                    type="button"
                    key={type}
                    onClick={() => insert(type)}
                    title={editor.description}
                  >
                    <span className={styles.icon} aria-hidden="true">
                      {editor.layerIcon ?? <Layers />}
                    </span>
                    <span>{blockLabel(type, editor.name)}</span>
                    {!compact && <Plus aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </section>
          ))}
        {showSections && sections.length > 0 && (
          <section>
            {search !== undefined && <h3>{t("embedded.templates")}</h3>}
            <div className={styles.list}>
              {sections.map((item) => (
                <button type="button" key={item.id} onClick={() => onTemplate(item, target)}>
                  <span className={styles.icon}>
                    {item.previewUrl ? (
                      <img alt="" src={item.previewUrl} />
                    ) : item.kind === "page" ? (
                      <PanelTop />
                    ) : (
                      <LayoutTemplate />
                    )}
                  </span>
                  <span>
                    {item.title}
                    <small>
                      {item.kind === "page" ? t("phone.replace") : t("phone.section")}
                      {item.description && " · " + item.description}
                    </small>
                  </span>
                  <Plus aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        )}
        {empty && <p role="status">{t("embedded.none")}</p>}
      </div>
      <label className={styles.destination}>
        <CornerDownRight />
        <span>{label}</span>
        <ChevronDown />
        <PhoneDestination destination={destination} />
      </label>
    </div>
  );
}
