import { type ReactNode } from "react";

import { type CustomFieldRenderContext } from "@/schema";
import {
  type ListSearchPickerMetadata,
  type SelectOptionGroup,
  type SelectOptionPreview,
  type SetPropOptions,
} from "@/schema/editorFields";
import { type QubixNode } from "@/validation";

export type { SetPropOptions };

export type QubixMode = "desktop" | "mobile";

type UnknownBlock = QubixNode<string, Record<string, unknown>>;

export type ResolvedBlock<T = unknown> = T extends QubixNode ? T : UnknownBlock;

export type BlockProps<T = unknown> = ResolvedBlock<T>["props"];

type TupleValue<T> = T extends readonly (infer Value)[] ? Value : T;

export type CharacteristicValue<
  T = unknown,
  K extends keyof BlockProps<T> = keyof BlockProps<T>,
> = TupleValue<NonNullable<BlockProps<T>[K]>>;

type SelectOption = string | number;

export type CharacteristicsContext<T = unknown> = {
  block: ResolvedBlock<T>;
  props: BlockProps<T>;
  qubixMode: QubixMode;
  getProp: <K extends keyof BlockProps<T> | string>(
    key: K,
    defaultValue?: unknown,
    options?: { responsive?: boolean },
  ) => unknown;
  setProp: <K extends keyof BlockProps<T> | string>(
    key: K,
    value: unknown,
    options?: SetPropOptions,
  ) => void;
  changeFrame: (payload: QubixNode) => void;
};

type BaseField<T = unknown, K extends keyof BlockProps<T> = keyof BlockProps<T>> = {
  key: K;
  label: string;
  when?: (ctx: CharacteristicsContext<T>) => boolean;
  defaultValue?: BlockProps<T>[K];
  /** When false, clear resets to defaultValue instead of deleting the key. */
  isOptional?: boolean;
  /** Prop is stored as a device tuple in JSON — editor writes `[value]` on first change. */
  responsive?: boolean;
};

type SelectFieldShape<Value, Ctx> = {
  type: "select";
  options: readonly Value[];
  getOptionLabel?: (value: Value) => string;
  getOptionPreview?: (value: Value) => SelectOptionPreview;
  optionGroups?: readonly SelectOptionGroup[];
  renderValue?: (ctx: Ctx, value: Value) => ReactNode;
  renderOption?: (value: Value) => ReactNode;
  display?: "default" | "iconToggle" | "typographyVariant";
  iconVariant?: "text" | "block";
};

type SwitchFieldShape = {
  type: "switch";
  description?: string;
};

type InputFieldShape<Value> = {
  type: "input";
  inputType?: "text" | "number";
  placeholder?: string;
  isDisabled?: boolean;
  parse?: (raw: string) => Value | undefined;
  classNames?: { input?: string };
};

type TextareaFieldShape = {
  type: "textarea";
  placeholder?: string;
  minRows?: number;
  maxRows?: number;
  hint?: string;
};

type UrlFieldShape = {
  type: "url";
  placeholder?: string;
  hint?: string;
  accept?: string[];
  trackAspect?: boolean;
};

type LinkFieldShape = {
  type: "link";
  placeholder?: string;
  isDisabled?: boolean;
};

type ColorFieldShape = {
  type: "color";
  presets?: readonly string[];
};

export type SelectField<
  T = unknown,
  K extends keyof BlockProps<T> = keyof BlockProps<T>,
> = BaseField<T, K> &
  SelectFieldShape<Extract<CharacteristicValue<T, K>, SelectOption>, CharacteristicsContext<T>>;

export type SwitchField<
  T = unknown,
  K extends keyof BlockProps<T> = keyof BlockProps<T>,
> = BaseField<T, K> & SwitchFieldShape;

export type InputField<
  T = unknown,
  K extends keyof BlockProps<T> = keyof BlockProps<T>,
> = BaseField<T, K> & InputFieldShape<CharacteristicValue<T, K>>;

export type TextareaField<
  T = unknown,
  K extends keyof BlockProps<T> = keyof BlockProps<T>,
> = BaseField<T, K> & TextareaFieldShape;

export type UrlField<T = unknown, K extends keyof BlockProps<T> = keyof BlockProps<T>> = BaseField<
  T,
  K
> &
  UrlFieldShape;

export type LinkField<T = unknown, K extends keyof BlockProps<T> = keyof BlockProps<T>> = BaseField<
  T,
  K
> &
  LinkFieldShape;

export type ColorField<
  T = unknown,
  K extends keyof BlockProps<T> = keyof BlockProps<T>,
> = BaseField<T, K> & ColorFieldShape;

type ListItemBaseField = {
  key: string;
  label: string;
  when?: (ctx: CharacteristicsContext) => boolean;
  defaultValue?: unknown;
  isOptional?: boolean;
  responsive?: boolean;
};

export type ListItemSelectField = ListItemBaseField & {} & SelectFieldShape<
    SelectOption,
    CharacteristicsContext
  >;

export type ListItemSwitchField = ListItemBaseField & SwitchFieldShape;

export type ListItemInputField = ListItemBaseField & InputFieldShape<unknown>;

export type ListItemTextareaField = ListItemBaseField & TextareaFieldShape;

export type ListItemUrlField = ListItemBaseField & UrlFieldShape;

export type ListItemLinkField = ListItemBaseField & LinkFieldShape;

export type ListItemColorField = ListItemBaseField & ColorFieldShape;

export type ListItemFieldConfig =
  | ListItemSelectField
  | ListItemSwitchField
  | ListItemInputField
  | ListItemTextareaField
  | ListItemUrlField
  | ListItemLinkField
  | ListItemColorField;

type ListFieldShape = {
  itemFields: ListItemCharacteristicsFieldConfig[];
  createDefaultItem?: () => unknown;
  getOptionLabel?: (item: unknown, index: number) => string;
  getOptionSubtitle?: (item: unknown, index: number) => string;
  getOptionBadge?: (item: unknown, index: number) => string;
  getOptionImage?: (item: unknown, index: number) => string | undefined;
  searchPicker?: ListSearchPickerMetadata;
};

export type ListItemListField = ListItemBaseField &
  ListFieldShape & {
    type: "list";
  };

export type ListItemCharacteristicsFieldConfig = ListItemFieldConfig | ListItemListField;

export type ListField<T = unknown, K extends keyof BlockProps<T> = keyof BlockProps<T>> = BaseField<
  T,
  K
> & {
  type: "list";
  itemFields: ListItemCharacteristicsFieldConfig[];
} & ListFieldShape;

export type AnyListField = ListField | ListItemListField;

export type ObjectField<
  T = unknown,
  K extends keyof BlockProps<T> = keyof BlockProps<T>,
> = BaseField<T, K> & {
  type: "object";
  itemFields: ListItemCharacteristicsFieldConfig[];
  getOptionLabel?: (item: unknown) => string;
  getOptionSubtitle?: (item: unknown) => string | undefined;
  getOptionImage?: (item: unknown) => string | undefined;
  searchPicker?: ListSearchPickerMetadata;
};

export type CustomField<T = unknown> = {
  type: "custom";
  label?: string;
  when?: (ctx: CharacteristicsContext<T>) => boolean;
  render: (ctx: CustomFieldRenderContext) => ReactNode;
};

type PropFieldConfig<T = unknown> = {
  [K in keyof BlockProps<T>]:
    | SelectField<T, K>
    | SwitchField<T, K>
    | InputField<T, K>
    | TextareaField<T, K>
    | UrlField<T, K>
    | LinkField<T, K>
    | ColorField<T, K>
    | ListField<T, K>
    | ObjectField<T, K>;
}[keyof BlockProps<T>];

export type CharacteristicsFieldConfig<T = unknown> = PropFieldConfig<T> | CustomField<T>;
export type NonListCharacteristicsFieldConfig<T = unknown> = Exclude<
  PropFieldConfig<T>,
  ListField<T> | ObjectField<T>
>;
export type LeafFieldConfig<T = unknown> =
  | NonListCharacteristicsFieldConfig<T>
  | ListItemFieldConfig;

export type ItemFieldConfig<T = unknown> = LeafFieldConfig<T> | ListItemListField | ListField<T>;

type FieldInput<F extends { type: string }> = Omit<F, "type">;

export function createCharacteristicsFields<T = unknown>() {
  return {
    select: <K extends keyof BlockProps<T>>(
      field: FieldInput<SelectField<T, K>>,
    ): SelectField<T, K> => ({
      ...field,
      type: "select",
    }),
    switch: <K extends keyof BlockProps<T>>(
      field: FieldInput<SwitchField<T, K>>,
    ): SwitchField<T, K> => ({
      ...field,
      type: "switch",
    }),
    input: <K extends keyof BlockProps<T>>(
      field: FieldInput<InputField<T, K>>,
    ): InputField<T, K> => ({
      ...field,
      type: "input",
    }),
    textarea: <K extends keyof BlockProps<T>>(
      field: FieldInput<TextareaField<T, K>>,
    ): TextareaField<T, K> => ({
      ...field,
      type: "textarea",
    }),
    url: <K extends keyof BlockProps<T>>(field: FieldInput<UrlField<T, K>>): UrlField<T, K> => ({
      ...field,
      type: "url",
    }),
    link: <K extends keyof BlockProps<T>>(field: FieldInput<LinkField<T, K>>): LinkField<T, K> => ({
      ...field,
      type: "link",
    }),
    color: <K extends keyof BlockProps<T>>(
      field: FieldInput<ColorField<T, K>>,
    ): ColorField<T, K> => ({
      ...field,
      type: "color",
    }),
    list: <K extends keyof BlockProps<T>>(field: FieldInput<ListField<T, K>>): ListField<T, K> => ({
      ...field,
      type: "list",
    }),
    object: <K extends keyof BlockProps<T>>(
      field: FieldInput<ObjectField<T, K>>,
    ): ObjectField<T, K> => ({
      ...field,
      type: "object",
    }),
    custom: (field: CustomField<T>): CustomField<T> => field,
  };
}
