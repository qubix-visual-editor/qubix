import { Input, ListBox, Select } from "@heroui/react";
import clsx from "clsx";
import { type ReactNode } from "react";

import {
  buildActionLinkTypeOptionId,
  parseActionNameFromLinkTypeOptionId,
} from "../../../../lib/linkTypeOptions";

import { type LinkInputType, type LinkSectionValue, type ModalOption } from "./LinkSectionTypes";

import styles from "./styles.module.scss";

type LinkValueControlProps = {
  selectedType: LinkInputType;
  href: string;
  placeholder: string;
  isDisabled: boolean;
  isHrefWarning?: boolean;
  selectedModalId: string;
  selectedActionName: string;
  modalDisplayValue: string;
  modalTypeLabel: string;
  eventTypeLabel: string;
  modalOptions: ModalOption[];
  actionNames: string[];
  firstModalId?: string;
  firstActionName?: string;
  link?: LinkSectionValue;
  endContent?: ReactNode;
  onChange: (link: LinkSectionValue | undefined) => void;
};

export function LinkValueControl({
  selectedType,
  href,
  placeholder,
  isDisabled,
  isHrefWarning = false,
  selectedModalId,
  selectedActionName,
  modalDisplayValue,
  modalTypeLabel,
  eventTypeLabel,
  modalOptions,
  actionNames,
  firstModalId,
  firstActionName,
  link,
  endContent,
  onChange,
}: LinkValueControlProps) {
  const hasModalOptions = modalOptions.length > 0;
  const hasActionOptions = actionNames.length > 0;

  return (
    <div className={clsx(styles.inputGroup, isHrefWarning && styles.inputGroupWarning)}>
      {selectedType === "url" ? (
        <Input
          value={href}
          placeholder={placeholder}
          variant="secondary"
          fullWidth
          disabled={isDisabled}
          aria-invalid={isHrefWarning || undefined}
          className={styles.urlInput}
          onChange={(event) => {
            const nextHref = event.target.value;
            // Keep an explicit link object on clear so component defaults (e.g. href: "#")
            // are not re-injected by getProp(defaultValue).
            onChange({ href: nextHref, isNewTab: link?.isNewTab });
          }}
        />
      ) : null}
      {selectedType === "modal" && hasModalOptions ? (
        <Select
          aria-label={modalTypeLabel}
          selectedKey={selectedModalId || firstModalId || null}
          variant="secondary"
          fullWidth
          className={styles.optionSelect}
          onSelectionChange={(key) => {
            const modalId = String(key ?? "").trim();
            if (!modalId) {
              return;
            }
            onChange({ href: `modal://${modalId}`, isNewTab: false });
          }}
        >
          <Select.Trigger className={styles.optionSelectTrigger}>
            <Select.Value>{modalDisplayValue || modalOptions[0]?.title}</Select.Value>
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              {modalOptions.map((option) => (
                <ListBox.Item key={option.id} id={option.id} textValue={option.title}>
                  {option.title}
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
        </Select>
      ) : null}
      {selectedType === "action" && hasActionOptions ? (
        <Select
          aria-label={eventTypeLabel}
          selectedKey={buildActionLinkTypeOptionId(selectedActionName || firstActionName || "")}
          variant="secondary"
          fullWidth
          className={styles.optionSelect}
          onSelectionChange={(key) => {
            const optionId = String(key ?? "");
            const actionName = parseActionNameFromLinkTypeOptionId(optionId);
            if (!actionName) {
              return;
            }
            onChange({ href: `action://${actionName}`, isNewTab: false });
          }}
        >
          <Select.Trigger className={styles.optionSelectTrigger}>
            <Select.Value>{selectedActionName || firstActionName}</Select.Value>
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              {actionNames.map((actionName) => {
                const actionOptionId = buildActionLinkTypeOptionId(actionName);
                return (
                  <ListBox.Item key={actionOptionId} id={actionOptionId} textValue={actionName}>
                    {actionName}
                  </ListBox.Item>
                );
              })}
            </ListBox>
          </Select.Popover>
        </Select>
      ) : null}
      {endContent}
    </div>
  );
}
