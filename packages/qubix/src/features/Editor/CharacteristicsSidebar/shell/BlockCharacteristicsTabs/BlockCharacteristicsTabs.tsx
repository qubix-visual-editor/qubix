import { type ReactNode } from "react";

import { type QubixNode } from "@/validation";

import { ListDrillProvider } from "../../Characteristics/list/ListDrillContext";
import { LayoutSection } from "../LayoutSection";

import styles from "./styles.module.scss";

type BlockCharacteristicsTabsProps = {
  block: QubixNode;
  targetBlockIds?: string[];
  characteristics: ReactNode;
};

export function BlockCharacteristicsTabs({
  block,
  targetBlockIds = [block.id],
  characteristics,
}: BlockCharacteristicsTabsProps) {
  return (
    <ListDrillProvider key={block.id}>
      <div className={styles.basicContent}>
        {characteristics}
        <div className={styles.layoutSection}>
          <LayoutSection block={block} targetBlockIds={targetBlockIds} />
        </div>
      </div>
    </ListDrillProvider>
  );
}
