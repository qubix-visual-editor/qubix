import { Button } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { useUnit } from "effector-react";
import { Plus } from "lucide-react";
import { type ReactNode } from "react";

import { type QubixNode } from "@/validation";

import { isBlockSlot } from "../../../../lib/isSlot";
import { frameAdded } from "../../../../models";
import { CharacteristicField } from "../../fields/CharacteristicField";
import { type CharacteristicsFieldConfig } from "../../types";
import { useBlockCharacteristics } from "../useBlockCharacteristics";

import styles from "./styles.module.scss";

type CharacteristicsFormProps = {
  block: QubixNode;
  fields: CharacteristicsFieldConfig[];
  targetBlockIds?: string[];
  children?: ReactNode;
};

export function CharacteristicsForm({
  block,
  fields,
  targetBlockIds,
  children,
}: CharacteristicsFormProps) {
  const ctx = useBlockCharacteristics(block, targetBlockIds);
  const addFrame = useUnit(frameAdded);
  const isSlot = isBlockSlot(block);
  const childCount = isSlot && Array.isArray(block.children) ? block.children.length : 0;

  return (
    <div className={styles.stack}>
      {fields.map((field, index) => {
        if (field.when && !field.when(ctx)) {
          return null;
        }

        if (field.type === "custom") {
          return <CharacteristicField key={`custom-${index}`} field={field} ctx={ctx} />;
        }

        const key = `${field.type}-${String(field.key)}`;

        return <CharacteristicField key={key} field={field} ctx={ctx} />;
      })}
      {isSlot && block.type !== "box" ? (
        <Button
          size="sm"
          variant="secondary"
          onPress={() => {
            addFrame({
              componentType: "box",
              position: {
                parentBlockId: block.id,
                childIndex: childCount,
              },
            });
          }}
        >
          <Plus className={styles.icon} />
          {t("components.addBlock")}
        </Button>
      ) : null}
      {children}
    </div>
  );
}
