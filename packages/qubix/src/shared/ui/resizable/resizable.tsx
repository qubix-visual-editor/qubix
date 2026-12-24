import clsx from "clsx";
import { GripHorizontal } from "lucide-react";
import {
  Group,
  Panel,
  Separator,
  type GroupProps,
  type PanelProps,
  type SeparatorProps,
} from "react-resizable-panels";

import styles from "./styles.module.scss";

export function ResizablePanelGroup({ className, ...props }: GroupProps) {
  return (
    <Group data-slot="resizable-panel-group" className={clsx(styles.group, className)} {...props} />
  );
}

export function ResizablePanel({ className, ...props }: PanelProps) {
  return <Panel data-slot="resizable-panel" className={clsx(styles.panel, className)} {...props} />;
}

export function ResizableHandle({ className, ...props }: SeparatorProps) {
  return (
    <Separator data-slot="resizable-handle" className={clsx(styles.handle, className)} {...props}>
      <div className={styles.handleGrip} aria-hidden>
        <GripHorizontal className={styles.handleIcon} />
      </div>
    </Separator>
  );
}
