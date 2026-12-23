import { Button, Input } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { ArrowDown, ArrowUp, ChevronLeft, Copy, Trash2 } from "lucide-react";

import { AutoHeightTextArea } from "./AutoHeightTextArea";

import styles from "./inspector.module.css";

export type ListItemActions = {
  count: number;
  move: (offset: number) => void;
  duplicate: () => void;
  remove: () => void;
  canDuplicate: boolean;
};

export function ListItemEditor({
  item,
  title,
  label,
  index,
  count,
  onChange,
  render,
  move,
  close,
  duplicate,
  remove,
  canDuplicate,
}: ListItemActions & {
  item: unknown;
  title: string;
  label: string;
  index: number;
  render?: (item: unknown, change: (value: unknown) => void) => React.ReactNode;
  onChange: (value: unknown) => void;
  close: () => void;
}) {
  return (
    <div className={styles.drill}>
      <Button
        size="sm"
        variant="ghost"
        className={styles.drillBack}
        aria-label={t("lists.drillAria")}
        onPress={close}
      >
        <ChevronLeft />
        {label}
      </Button>
      <strong className={styles.drillTitle}>{title}</strong>
      {render ? render(item, onChange) : <ItemValue value={item} onChange={onChange} />}
      <div className={styles.listActions}>
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          aria-label={t("lists.moveUp")}
          isDisabled={index === 0}
          onPress={() => move(-1)}
        >
          <ArrowUp />
        </Button>
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          aria-label={t("lists.moveDown")}
          isDisabled={index === count - 1}
          onPress={() => move(1)}
        >
          <ArrowDown />
        </Button>
        {canDuplicate ? (
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label={t("embedded.copy")}
            onPress={duplicate}
          >
            <Copy />
          </Button>
        ) : null}
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          aria-label={t("embedded.delete")}
          onPress={remove}
        >
          <Trash2 />
        </Button>
      </div>
    </div>
  );
}

function ItemValue({ value, onChange }: { value: unknown; onChange: (next: unknown) => void }) {
  if (typeof value === "boolean") {
    return (
      <input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />
    );
  }

  if (typeof value === "number") {
    return (
      <Input
        type="number"
        variant="secondary"
        fullWidth
        value={String(value)}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
    );
  }

  if (typeof value === "string") {
    return <AutoHeightTextArea value={value} onChange={onChange} />;
  }

  if (value && typeof value === "object") {
    return (
      <div className={styles.list}>
        {Object.entries(value).map(([key, child]) => (
          <div key={key} className={styles.field}>
            <span>{Array.isArray(value) ? Number(key) + 1 : key}</span>
            <ItemValue
              value={child}
              onChange={(next) => {
                if (Array.isArray(value)) {
                  onChange(value.map((item, index) => (index === Number(key) ? next : item)));
                  return;
                }

                onChange({ ...value, [key]: next });
              }}
            />
          </div>
        ))}
      </div>
    );
  }

  return <AutoHeightTextArea value="" onChange={onChange} />;
}
