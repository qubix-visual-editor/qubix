import { Input, ListBox, Select } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { useUnit } from "effector-react";
import { Link2, Unlink } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
  type FormEvent,
  type Key,
  type KeyboardEvent,
} from "react";

import { useQubixContext } from "@/integration";

import {
  buildActionLinkTypeOptionId,
  buildModalLinkTypeOptionId,
  URL_LINK_KEY,
  buildLinkTypeOptions,
  getModalLinkDisplayValue,
  normalizeActionNames,
  parseActionNameFromLinkTypeOptionId,
  parseModalIdFromLinkTypeOptionId,
} from "../lib/linkTypeOptions";
import { parseActionNameFromHref, parseModalIdFromHref } from "../lib/modalLinkHref";
import { $pageConfigModals } from "../models";
import { floatingChromeStyles } from "../styles";

import { isRichTextChromeTarget } from "./richTextChrome";

import styles from "./RichTextLinkPopover.module.scss";

type RichTextLinkPopoverProps = {
  isLinkActive: boolean;
  linkHref: string | null;
  openUpward?: boolean;
  onSetLink: (href: string) => void;
  onUnsetLink: () => void;
  onRestoreFocus: () => void;
};

export function RichTextLinkPopover({
  isLinkActive,
  linkHref,
  openUpward = false,
  onSetLink,
  onUnsetLink,
  onRestoreFocus,
}: RichTextLinkPopoverProps) {
  const modals = useUnit($pageConfigModals);
  const { data } = useQubixContext();
  const actionNames = useMemo(
    () => normalizeActionNames(data.actionNames ?? []),
    [data.actionNames],
  );
  const [isOpen, setIsOpen] = useState(false);
  const [href, setHref] = useState("");
  const panelId = useId();

  const selectedModalId = parseModalIdFromHref(href);
  const selectedActionName = parseActionNameFromHref(href);
  const isModalSelected = selectedModalId.length > 0;
  const isActionSelected = selectedActionName.length > 0;
  const linkTypeOptions = useMemo(
    () => buildLinkTypeOptions(modals, actionNames),
    [modals, actionNames],
  );
  const hasTypeOptions = linkTypeOptions.length > 1;
  const modalDisplayValue = isModalSelected
    ? getModalLinkDisplayValue(modals, selectedModalId)
    : "";

  const close = useCallback(
    (restoreFocus = true) => {
      setIsOpen(false);
      if (restoreFocus) {
        onRestoreFocus();
      }
    },
    [onRestoreFocus],
  );

  const open = useCallback(() => {
    setHref(linkHref ?? "");
    setIsOpen(true);
  }, [linkHref]);

  const toggle = useCallback(() => {
    if (isOpen) {
      close();
      return;
    }
    open();
  }, [close, isOpen, open]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!isRichTextChromeTarget(event.target)) {
        close();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [close, isOpen]);

  const applyHref = useCallback(
    (nextHref: string) => {
      const trimmed = nextHref.trim();
      if (!trimmed) {
        if (isLinkActive) {
          onUnsetLink();
          close(false);
          return;
        }

        close();
        return;
      }
      onSetLink(trimmed);
      close(false);
    },
    [close, isLinkActive, onSetLink, onUnsetLink],
  );

  const handleApply = useCallback(
    (event?: FormEvent) => {
      event?.preventDefault();
      applyHref(href);
    },
    [applyHref, href],
  );

  const handleRemove = useCallback(() => {
    onUnsetLink();
    close(false);
  }, [close, onUnsetLink]);

  const handleTypeChange = useCallback(
    (key: Key | null) => {
      const typeId = String(key ?? "");

      if (typeId === URL_LINK_KEY) {
        setHref(isModalSelected || isActionSelected ? "" : href);
        return;
      }

      const actionName = parseActionNameFromLinkTypeOptionId(typeId);

      if (actionName) {
        const nextHref = `action://${actionName}`;
        setHref(nextHref);
        onSetLink(nextHref);
        close(false);
        return;
      }

      const modalId = parseModalIdFromLinkTypeOptionId(typeId);

      if (!modalId) {
        return;
      }

      const nextHref = `modal://${modalId}`;
      setHref(nextHref);
      onSetLink(nextHref);
      close(false);
    },
    [close, href, isActionSelected, isModalSelected, onSetLink],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    },
    [close],
  );

  return (
    <div className={styles.root}>
      <button
        type="button"
        className={clsx(
          floatingChromeStyles.iconButton,
          isLinkActive || isOpen
            ? floatingChromeStyles.iconButtonActive
            : floatingChromeStyles.iconButtonInactive,
        )}
        onClick={toggle}
        aria-label={t("link.label")}
        aria-pressed={isLinkActive}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
      >
        <Link2 size={16} strokeWidth={2} aria-hidden />
      </button>

      {isOpen ? (
        <form
          id={panelId}
          className={clsx(styles.panel, openUpward && styles.panelUpward)}
          onClick={(event) => event.stopPropagation()}
          onSubmit={handleApply}
        >
          <div className={styles.inputGroup}>
            {hasTypeOptions ? (
              <Select
                aria-label={t("link.typeAria")}
                selectedKey={
                  isModalSelected
                    ? buildModalLinkTypeOptionId(selectedModalId)
                    : isActionSelected
                      ? buildActionLinkTypeOptionId(selectedActionName)
                      : URL_LINK_KEY
                }
                variant="secondary"
                className={styles.typeSelect}
                onSelectionChange={handleTypeChange}
              >
                <Select.Trigger className={styles.typeSelectTrigger}>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover data-rich-text-link-overlay>
                  <ListBox>
                    {linkTypeOptions.map((option) => (
                      <ListBox.Item key={option.id} id={option.id} textValue={option.textValue}>
                        {option.title}
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
              </Select>
            ) : null}
            {hasTypeOptions ? <div className={styles.separator} aria-hidden /> : null}
            <Input
              autoFocus={!isModalSelected && !isActionSelected}
              value={
                isActionSelected ? selectedActionName : isModalSelected ? modalDisplayValue : href
              }
              placeholder={t("link.placeholder")}
              variant="secondary"
              aria-label={t("link.label")}
              disabled={isModalSelected || isActionSelected}
              className={styles.input}
              onChange={(event) => setHref(event.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
          {!isModalSelected && !isActionSelected ? (
            <button type="submit" className={styles.applyButton}>
              {t("link.apply")}
            </button>
          ) : null}
          {isLinkActive ? (
            <button
              type="button"
              className={clsx(
                floatingChromeStyles.iconButton,
                floatingChromeStyles.iconButtonInactive,
                styles.removeButton,
              )}
              aria-label={t("link.remove")}
              onClick={handleRemove}
            >
              <Unlink size={16} strokeWidth={2} aria-hidden />
            </button>
          ) : null}
        </form>
      ) : null}
    </div>
  );
}
