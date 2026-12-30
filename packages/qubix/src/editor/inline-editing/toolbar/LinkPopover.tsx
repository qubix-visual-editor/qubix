import { ListBox, Select } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { Link2, Unlink } from "lucide-react";
import { useCallback, useState, type FormEvent } from "react";

import { getModalLinkDisplayValue, linkTypeOptions } from "../../../document/links/linkTypeOptions";
import { EditorSelect } from "../../ui/EditorSelect";

import styles from "../richTextToolbar.module.css";

import type { ToolbarPopover } from "./useOptionPopover";
import type { EmbeddedEnvironment } from "../../provider/context";

export function LinkPopover({
  isLinkActive,
  linkHref,
  openUpward,
  environment,
  onSetLink,
  onUnsetLink,
  popover,
}: {
  isLinkActive: boolean;
  linkHref: string | null;
  openUpward: boolean;
  environment: EmbeddedEnvironment;
  onSetLink: (href: string) => void;
  onUnsetLink: () => void;
  popover: ToolbarPopover;
}) {
  const [href, setHref] = useState("");
  const { isOpen, panelId, close, toggle } = popover;

  function toggleLink() {
    if (!isOpen) setHref(linkHref ?? "");

    toggle();
  }

  const {
    selectedModalId,
    selectedActionName,
    isModalSelected,
    isActionSelected,
    actionNames,
    modalOptions,
    hasModalOptions,
    hasActionOptions,
    firstModalId,
    firstActionName,
  } = linkTypeOptions(href, environment.pageConfig.modals ?? {}, environment.actionNames);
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

  function selectType(type: "url" | "modal" | "action") {
    if (type === "url") {
      setHref(isModalSelected || isActionSelected ? "" : href);

      return;
    }

    if (type === "modal" && firstModalId) {
      const nextHref = `modal://${firstModalId}`;

      setHref(nextHref);
      onSetLink(nextHref);
      close(false);

      return;
    }

    if (type === "action" && firstActionName) {
      const nextHref = `action://${firstActionName}`;

      setHref(nextHref);
      onSetLink(nextHref);
      close(false);
    }
  }

  return (
    <div className={styles.popoverRoot}>
      <button
        type="button"
        className={styles.iconButton}
        onClick={toggleLink}
        aria-label={t("link.label")}
        title={t("link.label")}
        aria-pressed={isLinkActive}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
      >
        <Link2 size={16} strokeWidth={2} aria-hidden />
      </button>
      {isOpen ? (
        <form
          id={panelId}
          className={`${styles.panel} ${styles.linkPanel}${
            openUpward ? ` ${styles.panelUpward}` : ""
          }`}
          onClick={(event) => event.stopPropagation()}
          onSubmit={handleApply}
        >
          <div className={styles.linkForm}>
            {hasModalOptions || hasActionOptions ? (
              <div className={styles.linkTypes} role="radiogroup" aria-label={t("link.typeAria")}>
                <button
                  type="button"
                  className={styles.typeButton}
                  role="radio"
                  aria-checked={!isModalSelected && !isActionSelected}
                  aria-pressed={!isModalSelected && !isActionSelected}
                  onClick={() => selectType("url")}
                >
                  {t("link.urlShort")}
                </button>
                {hasModalOptions ? (
                  <button
                    type="button"
                    className={styles.typeButton}
                    role="radio"
                    aria-checked={isModalSelected}
                    aria-pressed={isModalSelected}
                    onClick={() => selectType("modal")}
                  >
                    {t("preview.modalFallbackTitle")}
                  </button>
                ) : null}
                {hasActionOptions ? (
                  <button
                    type="button"
                    className={styles.typeButton}
                    role="radio"
                    aria-checked={isActionSelected}
                    aria-pressed={isActionSelected}
                    onClick={() => selectType("action")}
                  >
                    {t("link.eventShort")}
                  </button>
                ) : null}
              </div>
            ) : null}
            <div className={styles.linkRow}>
              {isModalSelected ? (
                <div className={styles.linkSelect} data-rich-text-link-overlay="">
                  <Select
                    aria-label={t("preview.modalFallbackTitle")}
                    selectedKey={selectedModalId || firstModalId}
                    variant="secondary"
                    fullWidth
                    onSelectionChange={(key) => {
                      if (key == null) return;

                      const nextHref = `modal://${String(key)}`;

                      setHref(nextHref);
                      onSetLink(nextHref);
                      close(false);
                    }}
                  >
                    <EditorSelect richText>
                      <ListBox>
                        {modalOptions.map((option) => (
                          <ListBox.Item key={option.id} id={option.id} textValue={option.title}>
                            {getModalLinkDisplayValue(
                              environment.pageConfig.modals ?? {},
                              option.id,
                            )}
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </EditorSelect>
                  </Select>
                </div>
              ) : isActionSelected ? (
                <div className={styles.linkSelect} data-rich-text-link-overlay="">
                  <Select
                    aria-label={t("link.eventShort")}
                    selectedKey={selectedActionName || firstActionName}
                    variant="secondary"
                    fullWidth
                    onSelectionChange={(key) => {
                      if (key == null) return;

                      const nextHref = `action://${String(key)}`;

                      setHref(nextHref);
                      onSetLink(nextHref);
                      close(false);
                    }}
                  >
                    <EditorSelect richText>
                      <ListBox>
                        {actionNames.map((name) => (
                          <ListBox.Item key={name} id={name} textValue={name}>
                            {name}
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </EditorSelect>
                  </Select>
                </div>
              ) : (
                <input
                  autoFocus
                  className={styles.linkInput}
                  value={href}
                  placeholder={t("link.placeholder")}
                  aria-label={t("link.label")}
                  onChange={(event) => setHref(event.target.value)}
                />
              )}
              {!isModalSelected && !isActionSelected ? (
                <button type="submit" className={styles.applyButton}>
                  {t("link.apply")}
                </button>
              ) : null}
              {isLinkActive ? (
                <button
                  type="button"
                  className={`${styles.iconButton} ${styles.removeButton}`}
                  aria-label={t("link.remove")}
                  title={t("link.remove")}
                  onClick={() => {
                    onUnsetLink();
                    close(false);
                  }}
                >
                  <Unlink size={16} strokeWidth={2} aria-hidden />
                </button>
              ) : null}
            </div>
          </div>
        </form>
      ) : null}
    </div>
  );
}
