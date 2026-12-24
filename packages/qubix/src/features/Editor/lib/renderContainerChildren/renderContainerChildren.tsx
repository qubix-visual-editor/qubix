import { type ReactNode } from "react";

import { BoxCell } from "@/integration";
import {
  EMPTY_SLOT_PLACEHOLDER,
  SLOT_EMPTY_PLACEHOLDER_KEY,
} from "@/integration/slotEmptyPlaceholder";
import { type QubixNode, type DeviceLayout } from "@/validation";

import { GroupChildRenderer } from "../GroupChildRenderer";

import styles from "./styles.module.scss";

export type RenderContainerChildrenOptions = {
  children: QubixNode[];
  wrapWithBoxCell?: boolean;
  boxLayoutAlignment?: DeviceLayout["alignment"];
};

export const renderContainerChildren = ({
  children,
  wrapWithBoxCell = false,
  boxLayoutAlignment,
}: RenderContainerChildrenOptions): ReactNode[] => {
  if (children.length === 0) {
    if (wrapWithBoxCell) {
      return [
        <BoxCell
          key={SLOT_EMPTY_PLACEHOLDER_KEY}
          layoutAlignment={boxLayoutAlignment}
          className={styles.emptyCell}
        >
          <div className={styles.emptyPlaceholder} />
        </BoxCell>,
      ];
    }

    return EMPTY_SLOT_PLACEHOLDER;
  }

  return children.map((child) => (
    <GroupChildRenderer
      key={child.id}
      block={child}
      wrapWithBoxCell={wrapWithBoxCell}
      boxLayoutAlignment={boxLayoutAlignment}
    />
  ));
};
