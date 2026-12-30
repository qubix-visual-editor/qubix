import { Button, Popover } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { X } from "lucide-react";
import { useContext, useState, type ReactNode } from "react";

import { usePhone } from "../../api/usePhone";
import { ColorField } from "../../ui/ColorField";
import { HeroSelect } from "../HeroSelect";

import { StyleEnvironment } from "./context";
import { colorParts } from "./values";

import css from "./styles.module.css";

export function Icon({
  title,
  children,
  run,
  active,
}: {
  title: string;
  children: ReactNode;
  run: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      className={css.icon}
      title={title}
      aria-label={title}
      aria-pressed={active}
      onClick={run}
    >
      {children}
    </button>
  );
}

export function Popup({
  title,
  trigger,
  children,
  wide = false,
  open,
  onOpenChange,
}: {
  title: string;
  trigger: ReactNode;
  children: ReactNode;
  wide?: boolean;
  open?: boolean;
  onOpenChange?: (value: boolean) => void;
}) {
  const env = useContext(StyleEnvironment);
  const phone = usePhone();
  const [local, set] = useState(false);

  const change = onOpenChange ?? set;

  return (
    <Popover isOpen={open ?? local} onOpenChange={change}>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        isIconOnly={!wide}
        aria-label={title}
        className={wide ? css.trigger : css.icon}
      >
        {trigger}
      </Button>
      <Popover.Content
        placement={phone ? "top" : "left top"}
        data-qubix-popover={env?.scope}
        data-theme="light"
        className={css.pop}
      >
        <Popover.Dialog data-inspector="" aria-label={title} className={css.stack}>
          <div className={css.row}>
            <strong>{title}</strong>
            <Icon title={t("styles.close")} run={() => change(false)}>
              <X />
            </Icon>
          </div>
          {children}
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}

export function Num({
  title,
  value,
  change,
  min = 0,
  max,
  unit = "px",
  placeholder,
  disabled = false,
}: {
  title: string;
  value?: number;
  change: (n: number) => void;
  min?: number;
  max?: number;
  unit?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [draft, set] = useState<string>();

  return (
    <label className={css.num}>
      <input
        aria-label={title}
        title={title}
        type="number"
        step="any"
        disabled={disabled}
        min={Number.isFinite(min) ? min : undefined}
        max={max}
        placeholder={placeholder}
        value={draft ?? value ?? ""}
        onBlur={() => set(undefined)}
        onChange={(e) => {
          const n = e.target.valueAsNumber;

          set(e.target.value);

          if (Number.isFinite(n) && n >= min && n <= (max ?? Infinity)) change(n);
        }}
      />
      {placeholder === "Mixed" && draft === undefined ? "" : unit}
    </label>
  );
}

export function Pick({
  title,
  value,
  options,
  change,
}: {
  title: string;
  value: string;
  options: readonly string[];
  change: (s: string) => void;
}) {
  return (
    <div className={css.pick}>
      <HeroSelect
        label={title}
        value={value}
        options={options.map((id) => ({ id, label: id }))}
        onChange={(id) => {
          if (id !== undefined) change(id);
        }}
      />
    </div>
  );
}

export function Color({
  value,
  change,
  reset,
}: {
  value: string;
  change: (s: string) => void;
  reset?: () => void;
}) {
  const env = useContext(StyleEnvironment);

  const { hex, alpha } = colorParts(value);

  function update(color: string, a: number) {
    const base = colorParts(color).hex;

    change(
      a === 100 || !/^#[a-f\d]{6}$/i.test(base)
        ? base
        : base +
            Math.round((a * 255) / 100)
              .toString(16)
              .padStart(2, "0"),
    );
  }

  return (
    <div className={css.color}>
      <ColorField
        presets={env?.colorPresets}
        value={hex}
        onChange={(s) => {
          if (!s) {
            if (reset) reset();
            else change("#000000");
          } else {
            const c = colorParts(s);

            update(c.hex, c.alpha !== 100 ? c.alpha : alpha);
          }
        }}
      />
      <Num
        title={t("styles.opacity")}
        value={alpha}
        max={100}
        unit="%"
        disabled={!/^#[a-f\d]{6}$/i.test(hex)}
        change={(n) => update(hex, n)}
      />
    </div>
  );
}
