import { type CSSProperties, type ReactNode } from "react";
import * as z from "zod/mini";

import { isDeviceTuple, type QubixNode } from "../validation/types";

export type SelectOption = string | number;

export type ResolvedFieldValue<T> = T extends readonly (infer V)[] ? V : T;

export type SetPropOptions = {
  responsive?: boolean;
  defaultValue?: unknown;
  isOptional?: boolean;
};

export type CustomFieldRenderContext = {
  block: QubixNode;
  props: Record<string, unknown>;
  qubixMode: "desktop" | "mobile";
  getProp: (key: string, defaultValue?: unknown, options?: { responsive?: boolean }) => unknown;
  setProp: (key: string, value: unknown, options?: SetPropOptions) => void;
  changeFrame: (payload: QubixNode) => void;
  uploadFile?: (file: File) => Promise<string>;
  createBlock: (
    componentType: string,
    props?: Record<string, unknown>,
    layout?: QubixNode["layout"],
    children?: QubixNode[],
  ) => QubixNode;
};

export type SelectOptionGroup = {
  title: string;
  options: readonly SelectOption[];
};

export type FieldResponsiveConfig = {
  label: string;
  responsive?: boolean;
  default?: unknown;
};

export function resolveFieldResponsive(
  config: Pick<FieldResponsiveConfig, "responsive">,
  defaultResponsive = true,
): boolean {
  return config.responsive ?? defaultResponsive;
}

export function validateFieldDefault(
  label: string,
  responsive: boolean,
  defaultValue: unknown,
): void {
  if (defaultValue === undefined) {
    return;
  }

  const isTuple = isDeviceTuple(defaultValue);

  if (responsive && !isTuple) {
    throw new Error(
      `Field "${label}": responsive fields require tuple default [T] or [T, T], got scalar.`,
    );
  }

  if (!responsive && isTuple) {
    throw new Error(`Field "${label}": non-responsive fields require scalar default, got array.`);
  }
}

export type EditorFieldContext = {
  getProp: (key: string, defaultValue?: unknown, options?: { responsive?: boolean }) => unknown;
};

export type BaseEditorFieldMetadata = {
  label: string;
  when?: (ctx: EditorFieldContext) => boolean;
  visibility?: boolean;
  /** Default for block creation and editor UI fallback — not applied during validation parse. */
  defaultValue?: unknown;
  /**
   * Prop is stored as a device tuple `[T]` or `[T, T]` in JSON (`DeviceTuple`).
   * Maps to Characteristics field config `responsive` and persisted `DeviceTuple` values.
   */
  deviceTuple?: boolean;
};

/** Visual preview for `display: "typographyVariant"` — inline style and/or CSS class. */
export type SelectOptionPreview = {
  style?: CSSProperties;
  className?: string;
};

/**
 * Editor-only metadata for `field.select`.
 * Not included in config JSON — only affects characteristics sidebar UI.
 *
 * - `getOptionLabel` — human-readable label instead of raw value (`"primary"` → "Primary").
 * - `optionGroups` — sections in the dropdown (`SelectSection`).
 * - `getOptionPreview` + `display: "typographyVariant"` — visual preview (`style` and/or `className`).
 * - `display: "iconToggle"` — segmented toggle with icons (`iconVariant: "text" | "block"`).
 *
 * The value in JSON always remains the token from `options`.
 */
export type SelectEditorFieldMetadata = BaseEditorFieldMetadata & {
  type: "select";
  options: readonly SelectOption[];
  /** Option label in the sidebar; does not change the value in JSON. */
  getOptionLabel?: (value: SelectOption) => string;
  /** Preview look for the option; used with `display: "typographyVariant"`. */
  getOptionPreview?: (value: SelectOption) => SelectOptionPreview;
  /** Grouping options in the dropdown. */
  optionGroups?: readonly SelectOptionGroup[];
  display?: "default" | "iconToggle" | "typographyVariant";
  iconVariant?: "text" | "block";
};

export type SwitchEditorFieldMetadata = BaseEditorFieldMetadata & {
  type: "switch";
  description?: string;
};

export type InputEditorFieldMetadata = BaseEditorFieldMetadata & {
  type: "input";
  inputType?: "text" | "number";
  placeholder?: string;
  isDisabled?: boolean;
  parse?: (raw: string) => unknown;
  classNames?: { input?: string };
};

export type TextareaEditorFieldMetadata = BaseEditorFieldMetadata & {
  type: "textarea";
  placeholder?: string;
  minRows?: number;
  maxRows?: number;
  hint?: string;
};

export type UrlEditorFieldMetadata = BaseEditorFieldMetadata & {
  type: "url";
  placeholder?: string;
  hint?: string;
  accept?: string[];
  trackAspect?: boolean;
};

export type LinkEditorFieldMetadata = BaseEditorFieldMetadata & {
  type: "link";
  placeholder?: string;
  isDisabled?: boolean;
};

export const imageAspectValueSchema = z.object({
  url: z.string(),
  aspect: z.optional(z.string()),
});

export type ImageAspectValue = z.infer<typeof imageAspectValueSchema>;

export function isImageAspectValue(value: unknown): value is ImageAspectValue {
  return (
    typeof value === "object" &&
    value !== null &&
    "url" in value &&
    typeof (value as ImageAspectValue).url === "string"
  );
}

export type ColorEditorFieldMetadata = BaseEditorFieldMetadata & {
  type: "color";
  presets?: readonly string[];
};

export type ListSearchPickerMetadata = {
  adapterKey: string;
  title?: string;
  searchPlaceholder?: string;
  replaceActionLabel?: string;
  keepOpenOnAdd?: boolean;
  closeOnReplace?: boolean;
};

export type ListEditorFieldMetadata = BaseEditorFieldMetadata & {
  type: "list";
  getOptionLabel?: (item: unknown, index: number) => string;
  getOptionSubtitle?: (item: unknown, index: number) => string;
  getOptionBadge?: (item: unknown, index: number) => string;
  getOptionImage?: (item: unknown, index: number) => string | undefined;
  createDefaultItem?: () => unknown;
  searchPicker?: ListSearchPickerMetadata;
};

export type UnwrapObjectEditorFieldMetadata = {
  type: "unwrapObject";
  label?: string;
  when?: (ctx: EditorFieldContext) => boolean;
  visibility?: boolean;
  getOptionLabel?: (item: unknown) => string;
  getOptionSubtitle?: (item: unknown) => string | undefined;
  getOptionImage?: (item: unknown) => string | undefined;
  searchPicker?: ListSearchPickerMetadata;
};

export type CustomEditorFieldMetadata = BaseEditorFieldMetadata & {
  type: "custom";
  render: (ctx: CustomFieldRenderContext) => ReactNode;
};

export type EditorFieldMetadata =
  | SelectEditorFieldMetadata
  | SwitchEditorFieldMetadata
  | InputEditorFieldMetadata
  | TextareaEditorFieldMetadata
  | UrlEditorFieldMetadata
  | LinkEditorFieldMetadata
  | ColorEditorFieldMetadata
  | ListEditorFieldMetadata
  | UnwrapObjectEditorFieldMetadata
  | CustomEditorFieldMetadata;

export const EDITOR_FIELD_METADATA_KEY = "@editor/editor-field-metadata";
