import { Input } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { ArrowUpRight } from "lucide-react";

import {
  getModalLinkDisplayValue,
  normalizeActionNames,
} from "../../document/links/linkTypeOptions";
import { parseActionNameFromHref, parseModalIdFromHref } from "../../document/links/modalLinkHref";

import { HeroSelect } from "./HeroSelect";

import styles from "./inspector.module.css";

import type { LinkEditorFieldMetadata } from "../../schema/editorFields";
import type { EmbeddedEnvironment } from "../provider/context";

type LinkValue = {
  href?: string;
  isNewTab?: boolean;
};

type LinkInputType = "url" | "modal" | "action";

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
  const selectedModalId = parseModalIdFromHref(href);
  const selectedActionName = parseActionNameFromHref(href);
  const isModalSelected = selectedModalId.length > 0;
  const isActionSelected = selectedActionName.length > 0;
  const selectedType: LinkInputType = isModalSelected
    ? "modal"
    : isActionSelected
      ? "action"
      : "url";
  const actionNames = normalizeActionNames(environment.actionNames ?? []);
  const modalOptions = Object.entries(environment.pageConfig.modals ?? {}).map(([id, modal]) => ({
    id,
    title: modal.title?.trim() || id,
  }));
  const hasModalOptions = modalOptions.length > 0;
  const hasActionOptions = actionNames.length > 0;
  const firstModalId = modalOptions[0]?.id;
  const firstActionName = actionNames[0];
  const warning = selectedType === "url" && !isValidLinkHref(href);
  const newTabDisabled = field.isDisabled || !href;

  function selectType(type: LinkInputType) {
    if (type === "url") {
      onChange(isModalSelected || isActionSelected ? { href: "", isNewTab: false } : link);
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
      {hasModalOptions || hasActionOptions ? (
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
          {hasModalOptions ? (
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

      {selectedType === "modal" && hasModalOptions ? (
        <div className={styles.linkValue} data-link-value="">
          <HeroSelect
            label={t("preview.modalFallbackTitle")}
            value={selectedModalId || firstModalId}
            disabled={field.isDisabled}
            options={modalOptions.map((option) => ({
              id: option.id,
              label: getModalLinkDisplayValue(environment.pageConfig.modals ?? {}, option.id),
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
    </div>
  );
}
