import clsx from "clsx";

import { type Layout } from "@/validation";

import styles from "./styles.module.scss";

type BoxCellProps = {
  layoutAlignment?: Layout;
  children: React.ReactNode;
  className?: string;
};

export function BoxCell({ layoutAlignment = "left", children, className }: BoxCellProps) {
  const justifyContentMap: Record<Layout, "flex-start" | "center" | "flex-end"> = {
    left: "flex-start",
    center: "center",
    right: "flex-end",
  };

  const justifyContent = justifyContentMap[layoutAlignment] || "center";

  return (
    <div
      className={clsx(styles.layoutCell, className)}
      style={{
        justifyContent,
      }}
    >
      {children}
    </div>
  );
}
