import { ComboBox, Input, ListBox } from "@heroui/react";
import { t, type MessageKey } from "@qubix-editor/locale";
import { RotateCcw } from "lucide-react";
import { useContext } from "react";

import { type PaddingField } from "../../document/paddingValue";
import { BASE_GAP_VALUES } from "../../validation";
import { DisplayContext } from "../provider/context";

import { usePresetInput } from "./draftCommit";

import styles from "./inspector.module.css";

const paddingSides = [
  {
    field: "paddingTop",
    labelKey: "embedded.paddingTop",
    placement: "bottom",
    className: styles.paddingTop,
  },
  {
    field: "paddingLeft",
    labelKey: "embedded.paddingLeft",
    placement: "right",
    className: styles.paddingLeft,
  },
  {
    field: "paddingRight",
    labelKey: "embedded.paddingRight",
    placement: "left",
    className: styles.paddingRight,
  },
  {
    field: "paddingBottom",
    labelKey: "embedded.paddingBottom",
    placement: "top",
    className: styles.paddingBottom,
  },
] as const satisfies readonly {
  field: PaddingField;
  labelKey: MessageKey;
  placement: "bottom" | "right" | "left" | "top";
  className: string;
}[];

function paddingOptions(current?: string) {
  if (current && !BASE_GAP_VALUES.includes(current as (typeof BASE_GAP_VALUES)[number])) {
    return [...BASE_GAP_VALUES, current];
  }

  return BASE_GAP_VALUES;
}

function PaddingSideControl({
  field,
  label,
  placement,
  className,
  value,
  onChange,
}: {
  field: PaddingField;
  label: string;
  placement: "bottom" | "right" | "left" | "top";
  className: string;
  value?: string;
  onChange: (field: PaddingField, value: string | undefined) => void;
}) {
  const scope = useContext(DisplayContext)?.scope;
  const options = paddingOptions(value);
  const input = usePresetInput(value, options, (next) => onChange(field, next));

  function openMenu(event: { currentTarget: HTMLInputElement }) {
    const trigger = event.currentTarget
      .closest(".combo-box")
      ?.querySelector<HTMLButtonElement>(".combo-box__trigger");

    if (trigger && trigger.getAttribute("aria-expanded") !== "true") {
      trigger.click();
    }
  }

  return (
    <div className={`${className} ${styles.paddingSide}`}>
      <ComboBox
        allowsCustomValue
        allowsEmptyCollection
        defaultFilter={() => true}
        fullWidth={false}
        menuTrigger="focus"
        variant="secondary"
        {...input}
        aria-label={label}
        className={styles.paddingCombo}
        data-has-value={value ? "true" : "false"}
      >
        <ComboBox.InputGroup>
          <Input placeholder="—" variant="secondary" onFocus={openMenu} />
          <ComboBox.Trigger className={styles.paddingTrigger} />
        </ComboBox.InputGroup>
        <ComboBox.Popover data-qubix-popover={scope} placement={placement}>
          <ListBox aria-label={label}>
            {options.map((option) => (
              <ListBox.Item key={option} id={option} textValue={option}>
                {option}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </ComboBox.Popover>
      </ComboBox>
    </div>
  );
}

export function PaddingBox({
  values,
  canReset,
  onChange,
  onReset,
}: {
  values: Partial<Record<PaddingField, string>>;
  canReset: boolean;
  onChange: (field: PaddingField, value: string | undefined) => void;
  onReset: () => void;
}) {
  return (
    <div className={styles.paddingBox} role="group" aria-label={t("embedded.padding")}>
      <button
        type="button"
        className={`${styles.iconButton} ${styles.paddingReset}`}
        disabled={!canReset}
        aria-label={t("embedded.reset")}
        onClick={onReset}
      >
        <RotateCcw />
      </button>
      {paddingSides.map(({ field, labelKey, placement, className }) => (
        <PaddingSideControl
          key={field}
          field={field}
          label={t(labelKey)}
          placement={placement}
          className={className}
          value={values[field]}
          onChange={onChange}
        />
      ))}
      <div className={styles.paddingCenter} aria-hidden>
        {t("layout.block")}
      </div>
    </div>
  );
}
