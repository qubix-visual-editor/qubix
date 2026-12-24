import { t } from "@qubix-editor/locale";
import { useUnit } from "effector-react";
import { SearchX } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import { useDrag } from "react-dnd";

import { ComponentListIcon } from "@/ui/ComponentListIcon";

import {
  useEditorSettings,
  type PreviewComponent,
  type PreviewTemplate,
} from "@/shared/editorApiContext";

import { calculateAddPositionFromSelectedBlock } from "../../lib/pageConfigReducers";
import { type ComponentDragItem } from "../../lib/layerDnDTypes";
import { usePageBlockTreeGetter } from "../../lib/usePageBlockTreeGetter";
import { $activeSelectedFrameId, frameAdded } from "../../models";

import { TemplateMenu } from "./TemplateMenu";

import styles from "./styles.module.scss";

function matchesFilter(component: PreviewComponent, query: string): boolean {
  if (!query) {
    return true;
  }

  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return true;
  }

  return (
    component.name.toLowerCase().includes(normalized) ||
    component.description.toLowerCase().includes(normalized)
  );
}

function matchesTemplateFilter(template: PreviewTemplate, query: string): boolean {
  if (!query) {
    return true;
  }

  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return true;
  }

  return (
    template.title.toLowerCase().includes(normalized) ||
    (template.description?.toLowerCase().includes(normalized) ?? false)
  );
}

export function ComponentsList() {
  const { componentsPreviewGroups, templates } = useEditorSettings();
  const [filterQuery, setFilterQuery] = useState("");

  const filteredComponents = useMemo(() => {
    return componentsPreviewGroups
      .flatMap((group) => group.components)
      .filter((component) => matchesFilter(component, filterQuery));
  }, [componentsPreviewGroups, filterQuery]);

  const filteredTemplates = useMemo(() => {
    return templates.filter((template) => matchesTemplateFilter(template, filterQuery));
  }, [templates, filterQuery]);

  const hasActiveFilter = filterQuery.trim().length > 0;
  const isEmptyFilterResult =
    hasActiveFilter && filteredComponents.length === 0 && filteredTemplates.length === 0;

  return (
    <div className={styles.root}>
      <input
        type="search"
        className={styles.filterInput}
        value={filterQuery}
        onChange={(event) => setFilterQuery(event.target.value)}
        placeholder={t("components.filterPlaceholder")}
        aria-label={t("components.filterAria")}
      />
      {isEmptyFilterResult ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIconWrap}>
            <SearchX className={styles.emptyIcon} />
          </div>
          <h3 className={styles.emptyTitle}>{t("components.emptyFilterTitle")}</h3>
          <p className={styles.emptyDescription}>{t("components.emptyFilterDescription")}</p>
        </div>
      ) : (
        <>
          <ul className={styles.list} aria-label={t("sidebar.components")}>
            {filteredComponents.map((component) => (
              <li key={component.type} className={styles.listItem}>
                <ComponentRow component={component} />
              </li>
            ))}
          </ul>
          <TemplateMenu templates={filteredTemplates} />
        </>
      )}
    </div>
  );
}

function ComponentRow({ component }: { component: PreviewComponent }) {
  const addFrame = useUnit(frameAdded);
  const selectedFrameId = useUnit($activeSelectedFrameId);
  const { getNodes } = usePageBlockTreeGetter();
  const didDragRef = useRef(false);
  const description = component.description.trim();

  const handleAdd = useCallback(() => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }

    const blocks = getNodes();
    const position = selectedFrameId
      ? calculateAddPositionFromSelectedBlock(blocks, selectedFrameId)
      : undefined;

    addFrame({
      componentType: component.type,
      ...(position ? { position } : {}),
    });
  }, [addFrame, component.type, getNodes, selectedFrameId]);

  const [{ opacity }, drag] = useDrag(
    () => ({
      type: "component",
      item: () => {
        didDragRef.current = true;
        return { type: "component", componentType: component.type } satisfies ComponentDragItem;
      },
      collect: (monitor) => ({
        opacity: monitor.isDragging() ? 0.4 : 1,
      }),
    }),
    [component.type],
  );

  return (
    <div
      className={styles.componentRow}
      ref={(node) => {
        drag(node);
      }}
      onClick={handleAdd}
      style={{ opacity }}
    >
      <ComponentListIcon compact>{component.icon}</ComponentListIcon>
      <div className={styles.componentText}>
        <span className={styles.componentName}>{component.name}</span>
        {description ? <span className={styles.componentDescription}>{description}</span> : null}
      </div>
    </div>
  );
}
