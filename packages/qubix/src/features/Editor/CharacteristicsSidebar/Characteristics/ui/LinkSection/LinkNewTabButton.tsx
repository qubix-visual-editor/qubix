import { Tooltip } from "@heroui/react";
import clsx from "clsx";
import { ArrowUpRight } from "lucide-react";

import { type LinkInputType, type LinkSectionValue } from "./LinkSectionTypes";

import styles from "./styles.module.scss";

type LinkNewTabButtonProps = {
  selectedType: LinkInputType;
  link?: LinkSectionValue;
  isNewTabSelected: boolean;
  isNewTabDisabled: boolean;
  openInNewTabLabel: string;
  onChange: (link: LinkSectionValue | undefined) => void;
};

export function LinkNewTabButton({
  selectedType,
  link,
  isNewTabSelected,
  isNewTabDisabled,
  openInNewTabLabel,
  onChange,
}: LinkNewTabButtonProps) {
  return (
    <Tooltip delay={300}>
      <Tooltip.Trigger>
        <button
          type="button"
          className={clsx(
            styles.newTabButton,
            isNewTabSelected && styles.newTabButtonActive,
            isNewTabDisabled && styles.newTabButtonDisabled,
          )}
          aria-label={openInNewTabLabel}
          aria-pressed={isNewTabSelected}
          disabled={isNewTabDisabled}
          onClick={() => {
            if (!link?.href || selectedType !== "url") {
              return;
            }

            onChange({ href: link.href, isNewTab: !isNewTabSelected });
          }}
        >
          <ArrowUpRight className={styles.newTabIcon} />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Content>{openInNewTabLabel}</Tooltip.Content>
    </Tooltip>
  );
}
