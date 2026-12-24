import clsx from "clsx";

import { type LinkInputType } from "./LinkSectionTypes";

import styles from "./styles.module.scss";

type LinkTypeBadgesProps = {
  selectedType: LinkInputType;
  isDisabled: boolean;
  hasModalOptions: boolean;
  hasActionOptions: boolean;
  canSelectModal: boolean;
  canSelectAction: boolean;
  urlTypeLabel: string;
  modalTypeLabel: string;
  eventTypeLabel: string;
  typeAriaLabel: string;
  onSelectType: (type: LinkInputType) => void;
};

export function LinkTypeBadges({
  selectedType,
  isDisabled,
  hasModalOptions,
  hasActionOptions,
  canSelectModal,
  canSelectAction,
  urlTypeLabel,
  modalTypeLabel,
  eventTypeLabel,
  typeAriaLabel,
  onSelectType,
}: LinkTypeBadgesProps) {
  return (
    <div className={styles.typeBadges} role="radiogroup" aria-label={typeAriaLabel}>
      <button
        type="button"
        role="radio"
        aria-checked={selectedType === "url"}
        disabled={isDisabled}
        className={clsx(styles.typeBadge, selectedType === "url" && styles.typeBadgeActive)}
        onClick={() => onSelectType("url")}
      >
        {urlTypeLabel}
      </button>
      {hasModalOptions ? (
        <button
          type="button"
          role="radio"
          aria-checked={selectedType === "modal"}
          disabled={!canSelectModal}
          className={clsx(styles.typeBadge, selectedType === "modal" && styles.typeBadgeActive)}
          onClick={() => onSelectType("modal")}
        >
          {modalTypeLabel}
        </button>
      ) : null}
      {hasActionOptions ? (
        <button
          type="button"
          role="radio"
          aria-checked={selectedType === "action"}
          disabled={!canSelectAction}
          className={clsx(styles.typeBadge, selectedType === "action" && styles.typeBadgeActive)}
          onClick={() => onSelectType("action")}
        >
          {eventTypeLabel}
        </button>
      ) : null}
    </div>
  );
}
