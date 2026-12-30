import { Input } from "@heroui/react";

import { AutoHeightTextArea } from "./AutoHeightTextArea";

import styles from "./inspector.module.css";

export function ListItemEditor({
  item,
  onChange,
  render,
}: {
  item: unknown;
  onChange: (value: unknown) => void;
  render?: (item: unknown, change: (value: unknown) => void) => React.ReactNode;
}) {
  return (
    <div className={styles.itemEditor}>
      {render ? render(item, onChange) : <ItemValue value={item} onChange={onChange} />}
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
