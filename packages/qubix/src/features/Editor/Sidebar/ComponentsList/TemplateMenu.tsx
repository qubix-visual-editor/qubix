import { Dropdown } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { useUnit } from "effector-react";
import { ChevronDown } from "lucide-react";
import { type Key } from "react";

import { type PreviewTemplate } from "@/shared/editorApiContext";

import { $activeSelectedFrameId, templateInserted } from "../../models";

import styles from "./styles.module.scss";

type TemplateMenuProps = {
  templates: PreviewTemplate[];
};

function templateKindLabel(kind: PreviewTemplate["kind"]): string | null {
  if (kind === "page") {
    return t("components.templateKindPage");
  }
  if (kind === "section") {
    return t("components.templateKindSection");
  }
  return null;
}

export function TemplateMenu({ templates }: TemplateMenuProps) {
  const applyTemplate = useUnit(templateInserted);
  const selectedFrameId = useUnit($activeSelectedFrameId);

  if (templates.length === 0) {
    return null;
  }

  const handleAction = (key: Key) => {
    const templateId = String(key ?? "");
    if (!templateId) {
      return;
    }

    const template = templates.find((item) => item.id === templateId);
    if (!template) {
      return;
    }

    if (template.kind === "page") {
      const confirmed = window.confirm(t("components.templateReplaceConfirm"));

      if (!confirmed) {
        return;
      }
    }

    applyTemplate({
      kind: template.kind,
      blocks: template.blocks,
      selectedBlockId: selectedFrameId || undefined,
    });
  };

  const templatesLabel = t("components.templates");
  const templatesAria = t("components.templatesAria");

  return (
    <div className={styles.templateMenuRoot}>
      <Dropdown>
        <Dropdown.Trigger
          className={`${styles.templateTriggerWrapper} ${styles.templateTrigger}`}
          aria-label={templatesAria}
        >
          <span className={styles.templateTriggerContent}>
            {templatesLabel}
            <ChevronDown className={styles.templateTriggerChevron} aria-hidden="true" />
          </span>
        </Dropdown.Trigger>
        <Dropdown.Popover placement="bottom start" className={styles.templatePopover}>
          <Dropdown.Menu aria-label={templatesAria} onAction={handleAction}>
            {templates.map((template) => {
              const kindLabel = templateKindLabel(template.kind);
              return (
                <Dropdown.Item key={template.id} id={template.id} textValue={template.title}>
                  <div className={styles.templateOption}>
                    <div className={styles.templateOptionHeader}>
                      <span className={styles.templateOptionTitle}>{template.title}</span>
                      {kindLabel ? (
                        <span className={styles.templateKindBadge}>{kindLabel}</span>
                      ) : null}
                    </div>
                    {template.description ? (
                      <span className={styles.templateOptionDescription}>
                        {template.description}
                      </span>
                    ) : null}
                  </div>
                </Dropdown.Item>
              );
            })}
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
    </div>
  );
}
