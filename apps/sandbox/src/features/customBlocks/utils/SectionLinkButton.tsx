import clsx from "clsx";

import styles from "./SectionLinkButton.module.scss";

type SectionLinkButtonProps = {
  label: string;
  href?: { href?: string };
  variant?: "outline" | "solid" | "ghost";
  editableProp?: string;
  className?: string;
};

export function SectionLinkButton({
  label,
  href,
  variant = "outline",
  editableProp,
  className,
}: SectionLinkButtonProps) {
  return (
    <a
      className={clsx(
        variant === "solid" && styles.solid,
        variant === "ghost" && styles.ghost,
        variant === "outline" && styles.outline,
        className,
      )}
      href={href?.href ?? "#"}
    >
      <span {...(editableProp ? { "data-editable-text": editableProp } : {})}>{label}</span>
    </a>
  );
}
