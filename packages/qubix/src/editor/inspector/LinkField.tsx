import { Input } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { ArrowUpRight } from "lucide-react";

import { linkTypeOptions, type LinkInputType } from "../../document/links/linkTypeOptions";
import { variableToken } from "../../document/variables";

import { HeroSelect } from "./HeroSelect";

import styles from "./inspector.module.css";

import type { LinkEditorFieldMetadata } from "../../schema/editorFields";
import type { EmbeddedEnvironment } from "../provider/context";

type LinkValue = {
  href?: string;
  isNewTab?: boolean;
};

function isValidLinkHref(href: string): boolean {
  const value = href.trim();

  if (!value) {
    return true;
  }

  return /^(mailto:|tel:|https?:|\/\/|\/|#|modal:\/\/|action:\/\/)/i.test(value);
}

export function LinkField({
  field,
  value,
  onChange,
  environment,
}: {
  field: LinkEditorFieldMetadata;
  value: unknown;
  onChange: (value: unknown) => void;
  environment: EmbeddedEnvironment;
}) {
  const link = (typeof value === "object" && value !== null ? value : {}) as LinkValue;
  const href = link.href ?? "";
  const literalHref = href.match(variableToken) ? "" : href;
  const {
    selectedModalId,
    selectedActionName,
    isModalSelected,
    isActionSelected,
    selectedType,
    actionNames,
    modalOptions,
    hasModalOptions,
    hasActionOptions,
    firstModalId,
    firstActionName,
  } = linkTypeOptions(literalHref, environment.pageConfig.modals ?? {}, environment.actionNames);
  const warning = selectedType === "url" && !isValidLinkHref(literalHref);
  const newTabDisabled = field.isDisabled || !href;
  const isMissingModal =
    isModalSelected && !modalOptions.some((option) => option.id === selectedModalId);
  const displayModalOptions = isMissingModal
    ? [{ id: selectedModalId, title: selectedModalId }, ...modalOptions]
    : modalOptions;

  function selectType(type: LinkInputType) {
    if (type === selectedType) return;

    if (type === "url") {
      onChange(field.isOptional ? undefined : { href: "", isNewTab: false });

      return;
    }

    if (type === "modal" && firstModalId) {
      onChange({ href: `modal://${firstModalId}`, isNewTab: false });

      return;
    }

    if (type === "action" && firstActionName) {
      onChange({ href: `action://${firstActionName}`, isNewTab: false });
    }
  }

  return (
    <div className={styles.linkField}>
      {hasModalOptions || hasActionOptions || isModalSelected || isActionSelected ? (
        <div
          className={styles.linkTypes}
          data-link-types=""
          role="radiogroup"
          aria-label={t("link.typeAria")}
        >
          <button
            type="button"
            role="radio"
            aria-checked={selectedType === "url"}
            aria-pressed={selectedType === "url"}
            disabled={field.isDisabled}
            onClick={() => selectType("url")}
          >
            {t("link.urlShort")}
          </button>
          {hasModalOptions || isModalSelected ? (
            <button
              type="button"
              role="radio"
              aria-checked={selectedType === "modal"}
              aria-pressed={selectedType === "modal"}
              disabled={field.isDisabled}
              onClick={() => selectType("modal")}
            >
              {t("preview.modalFallbackTitle")}
            </button>
          ) : null}
          {hasActionOptions ? (
            <button
              type="button"
              role="radio"
              aria-checked={selectedType === "action"}
              aria-pressed={selectedType === "action"}
              disabled={field.isDisabled}
              onClick={() => selectType("action")}
            >
              {t("link.eventShort")}
            </button>
          ) : null}
        </div>
      ) : null}

      {selectedType === "url" ? (
        <div className={styles.linkValue} data-link-value="">
          <Input
            type="text"
            variant="secondary"
            fullWidth
            value={href}
            placeholder={field.placeholder ?? t("link.placeholder")}
            disabled={field.isDisabled}
            aria-invalid={warning || undefined}
            onChange={(event) => onChange({ href: event.target.value, isNewTab: link.isNewTab })}
          />
          <button
            type="button"
            className={styles.newTabButton}
            title={t("embedded.newTab")}
            aria-label={t("embedded.newTab")}
            aria-pressed={Boolean(link.isNewTab)}
            disabled={newTabDisabled}
            onClick={() => onChange({ href, isNewTab: !link.isNewTab })}
          >
            <ArrowUpRight />
          </button>
        </div>
      ) : null}

      {isMissingModal ? (
        <small role="status">{t("link.modalMissing", { id: selectedModalId })}</small>
      ) : null}

      {selectedType === "modal" ? (
        <div className={styles.linkValue} data-link-value="">
          <HeroSelect
            label={t("preview.modalFallbackTitle")}
            value={selectedModalId}
            disabled={field.isDisabled}
            options={displayModalOptions.map((option) => ({
              id: option.id,
              label: option.title,
            }))}
            onChange={(id) => id && onChange({ href: `modal://${id}`, isNewTab: false })}
          />
        </div>
      ) : null}

      {selectedType === "action" && hasActionOptions ? (
        <div className={styles.linkValue} data-link-value="">
          <HeroSelect
            label={t("link.eventShort")}
            value={selectedActionName || firstActionName}
            disabled={field.isDisabled}
            options={actionNames.map((name) => ({ id: name, label: name }))}
            onChange={(id) => id && onChange({ href: `action://${id}`, isNewTab: false })}
          />
        </div>
      ) : null}

      {warning ? <small role="alert">{t("link.invalidHref")}</small> : null}

      {field.isOptional && href ? (
        <button
          type="button"
          className={styles.removeLinkButton}
          disabled={field.isDisabled}
          onClick={() => onChange(undefined)}
        >
          {t("link.remove")}
        </button>
      ) : null}
    </div>
  );
}
