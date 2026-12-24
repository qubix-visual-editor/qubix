import { Tabs, type TabsProps } from "@heroui/react";
import clsx from "clsx";

import tabStyles from "./styles.module.scss";

export function CharacteristicsTabs({ className, variant = "secondary", ...props }: TabsProps) {
  return <Tabs variant={variant} className={clsx(tabStyles.tabs, className)} {...props} />;
}

export { Tabs };
export { default as tabStyles } from "./styles.module.scss";
