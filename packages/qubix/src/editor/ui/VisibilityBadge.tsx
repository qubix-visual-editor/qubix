import { t } from "@qubix-editor/locale";
import { EyeOff, Monitor, Smartphone } from "lucide-react";

import styles from "./visibility.module.css";

import type { HiddenOn } from "../../document/visibility";

export function VisibilityBadge({
  hidden,
  compact = false,
}: {
  hidden: HiddenOn;
  compact?: boolean;
}) {
  const label =
    hidden === "both"
      ? t("embedded.hiddenBoth")
      : hidden === "desktop"
        ? t("embedded.hiddenDesktop")
        : t("embedded.hiddenMobile");
  const Device = hidden === "desktop" ? Monitor : Smartphone;

  return (
    <span data-hidden-on={hidden} className={styles.badge} title={label} aria-label={label}>
      <EyeOff aria-hidden />
      {compact ? hidden !== "both" && <Device aria-hidden /> : label}
    </span>
  );
}
