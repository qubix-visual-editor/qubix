import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { type ReactNode } from "react";

import styles from "./styles.module.scss";

type FieldLabelProps = {
  children: ReactNode;
  variant?: "stacked" | "inline";
  className?: string;
  htmlFor?: string;
  responsive?: boolean;
};

export function ResponsiveLabelIndicator() {
  return (
    <span
      className={styles.responsiveIndicator}
      aria-label={t("properties.responsiveAria")}
      title={t("properties.responsiveTitle")}
    />
  );
}

export function ResponsiveLabelContent({ children }: { children: ReactNode }) {
  return (
    <span className={styles.responsiveContent}>
      {children}
      <ResponsiveLabelIndicator />
    </span>
  );
}

function FieldLabelContent({
  children,
  responsive,
}: Pick<FieldLabelProps, "children" | "responsive">) {
  if (!responsive) {
    return children;
  }

  return <ResponsiveLabelContent>{children}</ResponsiveLabelContent>;
}

export function FieldLabel({
  children,
  variant = "stacked",
  className,
  htmlFor,
  responsive,
}: FieldLabelProps) {
  if (variant === "inline") {
    return (
      <label htmlFor={htmlFor} className={clsx(styles.inlineLabel, className)}>
        <FieldLabelContent responsive={responsive}>{children}</FieldLabelContent>
      </label>
    );
  }

  return (
    <label htmlFor={htmlFor} className={clsx(styles.stackedLabel, className)}>
      <FieldLabelContent responsive={responsive}>{children}</FieldLabelContent>
    </label>
  );
}
