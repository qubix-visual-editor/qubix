import { t } from "@qubix-editor/locale";
import { useUnit } from "effector-react";
import { useMemo } from "react";

import { useQubixContext } from "@/integration";

import { getModalLinkDisplayValue, normalizeActionNames } from "../../../../lib/linkTypeOptions";
import { parseActionNameFromHref, parseModalIdFromHref } from "../../../../lib/modalLinkHref";
import { $pageConfigModals } from "../../../../models";
import { FieldLabel } from "../../../shared";

import { isValidLinkHref } from "./isValidLinkHref";
import { LinkNewTabButton } from "./LinkNewTabButton";
import { type LinkInputType, type LinkSectionValue } from "./LinkSectionTypes";
import { LinkTypeBadges } from "./LinkTypeBadges";
import { LinkValueControl } from "./LinkValueControl";

import styles from "./styles.module.scss";

type LinkSectionProps = {
  link?: LinkSectionValue;
  onChange: (link: LinkSectionValue | undefined) => void;
  label?: string;
  labelResponsive?: boolean;
  placeholder?: string;
  isDisabled?: boolean;
};

export function LinkSection({
  link,
  onChange,
  label,
  labelResponsive,
  placeholder,
  isDisabled = false,
}: LinkSectionProps) {
  const modals = useUnit($pageConfigModals);
  const { data } = useQubixContext();
  const actionNames = useMemo(
    () => normalizeActionNames(data.actionNames ?? []),
    [data.actionNames],
  );

  const href = link?.href ?? "";
  const selectedModalId = parseModalIdFromHref(href);
  const selectedActionName = parseActionNameFromHref(href);
  const isModalSelected = selectedModalId.length > 0;
  const isActionSelected = selectedActionName.length > 0;
  const selectedType: LinkInputType = isModalSelected
    ? "modal"
    : isActionSelected
      ? "action"
      : "url";
  const isNewTabSelected = !isModalSelected && !isActionSelected && (link?.isNewTab ?? false);
  const isNewTabDisabled = isDisabled || !link?.href || isModalSelected || isActionSelected;
  const resolvedLabel = label ?? t("link.label");
  const resolvedPlaceholder = placeholder ?? t("link.placeholder");
  const openInNewTabLabel = t("link.openInNewTab");
  const modalTypeLabel = t("preview.modalFallbackTitle");
  const eventTypeLabel = t("link.eventShort");
  const urlTypeLabel = t("link.urlShort");

  const modalOptions = useMemo(
    () =>
      Object.entries(modals).map(([id, modal]) => ({
        id,
        title: modal.title?.trim() || id,
      })),
    [modals],
  );
  const hasModalOptions = modalOptions.length > 0;
  const hasActionOptions = actionNames.length > 0;
  const hasTypeOptions = hasModalOptions || hasActionOptions;
  const firstModalId = modalOptions[0]?.id;
  const firstActionName = actionNames[0];
  const canSelectModal = hasModalOptions && !isDisabled;
  const canSelectAction = hasActionOptions && !isDisabled;
  const modalDisplayValue = isModalSelected
    ? getModalLinkDisplayValue(modals, selectedModalId)
    : "";
  const isHrefWarning = selectedType === "url" && !isValidLinkHref(href);

  const selectLinkType = (typeId: LinkInputType) => {
    if (typeId === "url") {
      onChange(isModalSelected || isActionSelected ? { href: "", isNewTab: false } : link);
      return;
    }

    if (typeId === "modal") {
      if (!firstModalId) {
        return;
      }
      onChange({ href: `modal://${firstModalId}`, isNewTab: false });
      return;
    }

    if (!firstActionName) {
      return;
    }
    onChange({ href: `action://${firstActionName}`, isNewTab: false });
  };

  return (
    <div>
      <FieldLabel responsive={labelResponsive}>{resolvedLabel}</FieldLabel>
      {hasTypeOptions ? (
        <LinkTypeBadges
          selectedType={selectedType}
          isDisabled={isDisabled}
          hasModalOptions={hasModalOptions}
          hasActionOptions={hasActionOptions}
          canSelectModal={canSelectModal}
          canSelectAction={canSelectAction}
          urlTypeLabel={urlTypeLabel}
          modalTypeLabel={modalTypeLabel}
          eventTypeLabel={eventTypeLabel}
          typeAriaLabel={t("link.typeAria")}
          onSelectType={selectLinkType}
        />
      ) : null}
      <LinkValueControl
        selectedType={selectedType}
        href={href}
        placeholder={resolvedPlaceholder}
        isDisabled={isDisabled}
        isHrefWarning={isHrefWarning}
        selectedModalId={selectedModalId}
        selectedActionName={selectedActionName}
        modalDisplayValue={modalDisplayValue}
        modalTypeLabel={modalTypeLabel}
        eventTypeLabel={eventTypeLabel}
        modalOptions={modalOptions}
        actionNames={actionNames}
        firstModalId={firstModalId}
        firstActionName={firstActionName}
        link={link}
        onChange={onChange}
        endContent={
          selectedType === "url" ? (
            <LinkNewTabButton
              selectedType={selectedType}
              link={link}
              isNewTabSelected={isNewTabSelected}
              isNewTabDisabled={isNewTabDisabled}
              openInNewTabLabel={openInNewTabLabel}
              onChange={onChange}
            />
          ) : null
        }
      />
      {isHrefWarning ? <p className={styles.warning}>{t("link.invalidHref")}</p> : null}
    </div>
  );
}

export type { LinkSectionValue } from "./LinkSectionTypes";
