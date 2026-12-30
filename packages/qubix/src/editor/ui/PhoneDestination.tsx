import { ListBox, Select } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { CornerDownRight } from "lucide-react";

import { EditorSelect } from "./EditorSelect";

import "../inspectorHero.css";
import styles from "./phoneDestination.module.css";

import type { useDestination } from "./useDestination";

export function PhoneDestination({
  destination,
}: {
  destination: ReturnType<typeof useDestination>;
}) {
  const { options, index, select, label } = destination;

  return (
    <Select
      data-inspector=""
      className={styles.destination}
      aria-label={t("phone.destination")}
      variant="secondary"
      fullWidth
      isDisabled={index < 0}
      selectedKey={index < 0 ? null : index}
      onSelectionChange={(key) => {
        if (typeof key === "number") select(key);
      }}
    >
      <EditorSelect
        value={
          <>
            <CornerDownRight aria-hidden="true" size={18} />
            <span>{label}</span>
          </>
        }
      >
        <ListBox className={styles.options}>
          {options.map((option, i) => (
            <ListBox.Item key={i} id={i} textValue={option}>
              {option}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </EditorSelect>
    </Select>
  );
}
