import clsx from "clsx";
import { type ReactNode } from "react";

import styles from "./styles.module.scss";

type ComponentListIconProps = {
  children: ReactNode;
  compact?: boolean;
};

export function ComponentListIcon({ children, compact = false }: ComponentListIconProps) {
  return (
    <div className={clsx(styles.root, compact && styles.rootCompact)}>
      <div className={clsx(styles.inner, compact && styles.innerCompact)}>{children}</div>
    </div>
  );
}
