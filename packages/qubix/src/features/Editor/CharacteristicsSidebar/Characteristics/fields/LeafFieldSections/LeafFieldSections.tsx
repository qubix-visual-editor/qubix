import { Input, TextArea } from "@heroui/react";

import { NUMBER_INPUT_STEP } from "../../../numberInputConstants";
import { CharacteristicSwitch, CssColorInput, FileUrlField } from "../../../shared";
import { type CharacteristicsContext, type LeafFieldConfig } from "../../types";
import { LinkSection, type LinkSectionValue } from "../../ui/LinkSection";
import { CharacteristicFieldLabel } from "../CharacteristicFieldLabel";
import { getSetPropOptions, parseInputValue } from "../fieldPropHelpers";
import { ImageAspectDisplay } from "../ImageAspectDisplay";
import { isImageAspectValue, resolveImageUrl } from "../imageValueHelpers";
import { useSyncImageAspect } from "../useSyncImageAspect";
import { resolveMediaKind, useSyncVideoAspect } from "../useSyncVideoAspect";

import styles from "./styles.module.scss";

type FieldSectionProps<T extends LeafFieldConfig> = {
  field: T;
  ctx: CharacteristicsContext;
  currentValue: unknown;
};

export function SwitchFieldSection({
  field,
  ctx,
  currentValue,
}: FieldSectionProps<Extract<LeafFieldConfig, { type: "switch" }>>) {
  return (
    <div>
      {field.label ? <CharacteristicFieldLabel field={field} /> : null}
      <CharacteristicSwitch
        isSelected={!!currentValue}
        onChange={(value) => ctx.setProp(field.key, value, getSetPropOptions(field))}
      >
        {field.description ? <span className={styles.description}>{field.description}</span> : null}
      </CharacteristicSwitch>
    </div>
  );
}

export function InputFieldSection({
  field,
  ctx,
  currentValue,
}: FieldSectionProps<Extract<LeafFieldConfig, { type: "input" }>>) {
  const displayValue = currentValue != null ? String(currentValue) : "";

  return (
    <div>
      <CharacteristicFieldLabel field={field} />
      <Input
        type={field.inputType ?? "text"}
        step={field.inputType === "number" ? NUMBER_INPUT_STEP : undefined}
        value={displayValue}
        placeholder={field.placeholder}
        variant="secondary"
        fullWidth
        className={field.classNames?.input}
        onChange={(event) => {
          const raw = event.target.value;
          const parsed = parseInputValue(field, raw);
          if (parsed === undefined) return;
          ctx.setProp(field.key, parsed, getSetPropOptions(field));
        }}
      />
    </div>
  );
}

export function TextareaFieldSection({
  field,
  ctx,
  currentValue,
}: FieldSectionProps<Extract<LeafFieldConfig, { type: "textarea" }>>) {
  const displayValue = currentValue != null ? String(currentValue) : "";

  return (
    <div>
      <CharacteristicFieldLabel field={field} />
      <TextArea
        value={displayValue}
        placeholder={field.placeholder}
        variant="secondary"
        fullWidth
        rows={field.minRows ?? 3}
        onChange={(event) => ctx.setProp(field.key, event.target.value, getSetPropOptions(field))}
      />
      {field.hint ? <p className={styles.hint}>{field.hint}</p> : null}
    </div>
  );
}

export function UrlFieldSection({
  field,
  ctx,
  currentValue,
}: FieldSectionProps<Extract<LeafFieldConfig, { type: "url" }>>) {
  const rawValue = ctx.props[field.key];
  const displayValue = field.trackAspect
    ? resolveImageUrl(currentValue)
    : currentValue != null
      ? String(currentValue)
      : "";
  const aspect = isImageAspectValue(currentValue) ? currentValue.aspect : undefined;
  const mediaKind = resolveMediaKind(field.accept);

  useSyncImageAspect({
    trackAspect: field.trackAspect && mediaKind !== "video",
    responsive: field.responsive,
    imageKey: String(field.key),
    rawImageValue: rawValue,
    setProp: ctx.setProp,
  });

  useSyncVideoAspect({
    enabled: field.trackAspect && mediaKind === "video",
    responsive: field.responsive,
    imageKey: String(field.key),
    rawImageValue: rawValue,
    setProp: ctx.setProp,
  });

  return (
    <div className={styles.stack}>
      <FileUrlField
        label={field.label}
        labelResponsive={field.responsive}
        value={displayValue}
        placeholder={field.placeholder}
        hint={field.hint}
        accept={field.accept}
        onChange={(nextValue) =>
          ctx.setProp(
            field.key,
            field.trackAspect ? { url: nextValue } : nextValue,
            getSetPropOptions(field),
          )
        }
      />
      {field.trackAspect ? <ImageAspectDisplay aspect={aspect} /> : null}
    </div>
  );
}

export function LinkFieldSection({
  field,
  ctx,
  currentValue,
}: FieldSectionProps<Extract<LeafFieldConfig, { type: "link" }>>) {
  const linkValue =
    currentValue && typeof currentValue === "object" && "href" in currentValue
      ? (currentValue as LinkSectionValue)
      : undefined;

  return (
    <LinkSection
      label={field.label}
      labelResponsive={field.responsive}
      link={linkValue}
      placeholder={field.placeholder}
      isDisabled={field.isDisabled}
      onChange={(value) => ctx.setProp(field.key, value, getSetPropOptions(field))}
    />
  );
}

export function ColorFieldSection({
  field,
  ctx,
  currentValue,
}: FieldSectionProps<Extract<LeafFieldConfig, { type: "color" }>>) {
  const colorValue = typeof currentValue === "string" ? currentValue : "";

  return (
    <CssColorInput
      label={field.label}
      labelResponsive={field.responsive}
      value={colorValue}
      presets={field.presets}
      onChange={(value) => ctx.setProp(field.key, value, getSetPropOptions(field))}
      onReset={
        field.defaultValue !== undefined
          ? () => ctx.setProp(field.key, field.defaultValue, getSetPropOptions(field))
          : undefined
      }
    />
  );
}
