import { Button, Input } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { Plus, Trash2 } from "lucide-react";
import { useMemo } from "react";

import { type Attrs } from "@/validation";

import { ResetFieldButton } from "../../shared";
import { FieldLabel } from "../formPrimitives";

import styles from "./styles.module.scss";

type AttrsSectionProps = {
  attrs?: Attrs;
  onChange: (attrs: Attrs) => void;
  onReset?: () => void;
};

export function AttrsSection({ attrs, onChange, onReset }: AttrsSectionProps) {
  const entries = useMemo(() => attrs ?? [], [attrs]);
  const canReset = entries.length > 0;

  return (
    <div className={styles.root} role="group" aria-label={t("layout.attributes")}>
      <div className={styles.header}>
        <FieldLabel className={styles.sectionLabel}>{t("layout.attributes")}</FieldLabel>
        <div className={styles.headerActions}>
          <Button
            isIconOnly
            size="sm"
            variant="secondary"
            className={styles.addButton}
            aria-label={t("layout.addAttributeAria")}
            onPress={() => onChange([...entries, { key: "", value: "" }])}
          >
            <Plus className={styles.actionIcon} />
          </Button>
          {onReset ? (
            <ResetFieldButton
              isDisabled={!canReset}
              onPress={() => {
                onReset();
              }}
            />
          ) : null}
        </div>
      </div>
      <div className={styles.list}>
        {entries.map((entry, index) => (
          <div key={index} className={styles.row}>
            <Input
              value={entry.key}
              placeholder="key"
              variant="secondary"
              fullWidth
              className={styles.keyInput}
              onChange={(event) => {
                onChange(
                  entries.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, key: event.target.value } : item,
                  ),
                );
              }}
            />
            <Input
              value={entry.value}
              placeholder="value"
              variant="secondary"
              fullWidth
              className={styles.valueInput}
              onChange={(event) => {
                onChange(
                  entries.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, value: event.target.value } : item,
                  ),
                );
              }}
            />
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              className={styles.removeButton}
              aria-label={t("layout.removeAttributeAria")}
              onPress={() => onChange(entries.filter((_, itemIndex) => itemIndex !== index))}
            >
              <Trash2 className={styles.actionIcon} />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
