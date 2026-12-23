import { type ReactNode } from "react";
import * as z from "zod/mini";

import { deviceTupleSchema, linkSchema } from "../validation/commonSchemas";
import { type DeviceTuple } from "../validation/types";

import {
  createOptionsSchema,
  defineField,
  editorField,
  isOptionalSchema,
  type FieldDefinition,
  withEditorFieldMetadata,
} from "./createSchemaFromFields";
import {
  resolveFieldResponsive,
  validateFieldDefault,
  type BaseEditorFieldMetadata,
  type ColorEditorFieldMetadata,
  type CustomEditorFieldMetadata,
  type CustomFieldRenderContext,
  type EditorFieldContext,
  type EditorFieldMetadata,
  type FieldResponsiveConfig,
  type ImageAspectValue,
  imageAspectValueSchema,
  type InputEditorFieldMetadata,
  type LinkEditorFieldMetadata,
  type ListEditorFieldMetadata,
  type ListSearchPickerMetadata,
  type SelectOption,
  type SelectOptionGroup,
  type SelectOptionPreview,
  type SwitchEditorFieldMetadata,
  type TextareaEditorFieldMetadata,
  type UnwrapObjectEditorFieldMetadata,
  type UrlEditorFieldMetadata,
} from "./editorFieldTypes";

function inferFieldValue<T>(item: unknown): T | undefined {
  return typeof item === "object" && item !== null ? (item as T) : undefined;
}

type FieldBaseConfig = Pick<BaseEditorFieldMetadata, "label" | "when">;
type FieldVisibilityConfig = Pick<BaseEditorFieldMetadata, "visibility">;

type FieldCustomConfig<TValue, TSchema extends z.core.$ZodType = z.core.$ZodType> = {
  schema: TSchema;
  default?: TValue;
  responsive?: boolean;
  label?: string;
  when?: (ctx: EditorFieldContext) => boolean;
  visibility?: boolean;
  metadata?: EditorFieldMetadata;
  render?: (ctx: CustomFieldRenderContext) => ReactNode;
};

type FieldTextConfig = FieldBaseConfig &
  FieldVisibilityConfig &
  Pick<InputEditorFieldMetadata, "placeholder" | "classNames" | "isDisabled"> & {
    default?: string;
    responsive?: false;
  };

type FieldTextareaConfig = FieldBaseConfig &
  FieldVisibilityConfig &
  Pick<TextareaEditorFieldMetadata, "placeholder" | "minRows" | "maxRows" | "hint"> & {
    default?: string;
    responsive?: false;
  };

type FieldUrlConfig = FieldBaseConfig &
  FieldVisibilityConfig &
  Pick<UrlEditorFieldMetadata, "placeholder" | "hint" | "accept" | "trackAspect"> &
  FieldResponsiveConfig & {
    default?: string | DeviceTuple<string> | ImageAspectValue | DeviceTuple<ImageAspectValue>;
  };

type FieldNumberConfig = FieldBaseConfig &
  FieldVisibilityConfig &
  Pick<InputEditorFieldMetadata, "placeholder" | "classNames"> &
  FieldResponsiveConfig & {
    default?: number | DeviceTuple<number>;
  };

type FieldBooleanConfig = FieldBaseConfig &
  FieldVisibilityConfig &
  Pick<SwitchEditorFieldMetadata, "description"> &
  FieldResponsiveConfig & {
    default?: boolean | DeviceTuple<boolean>;
  };

type FieldSelectConfig<TOption extends SelectOption> = FieldBaseConfig &
  FieldVisibilityConfig &
  FieldResponsiveConfig & {
    default?: TOption | DeviceTuple<TOption>;
    options: readonly TOption[];
    /** See {@link SelectEditorFieldMetadata} — select UI customization in the sidebar. */
    getOptionLabel?: (value: TOption) => string;
    getOptionPreview?: (value: TOption) => SelectOptionPreview;
    optionGroups?: readonly { title: string; options: readonly TOption[] }[];
    display?: "default" | "iconToggle" | "typographyVariant";
    iconVariant?: "text" | "block";
  };

type LinkValue = z.infer<typeof linkSchema>;

type FieldLinkConfig = FieldBaseConfig &
  FieldVisibilityConfig &
  Pick<LinkEditorFieldMetadata, "placeholder" | "isDisabled"> & {
    default?: LinkValue;
  };

type FieldColorConfig = FieldBaseConfig &
  FieldVisibilityConfig &
  Pick<ColorEditorFieldMetadata, "presets"> &
  FieldResponsiveConfig & {
    default?: string | DeviceTuple<string>;
  };

type FieldListOptionMetadata<TItem> = {
  getOptionLabel?: (item: TItem, index: number) => string;
  getOptionSubtitle?: (item: TItem, index: number) => string;
  getOptionBadge?: (item: TItem, index: number) => string;
  getOptionImage?: (item: TItem, index: number) => string | undefined;
};

type FieldListConfig<TItem> = FieldBaseConfig &
  FieldVisibilityConfig &
  FieldListOptionMetadata<TItem> & {
    itemSchema: z.ZodMiniType<TItem>;
    default?: TItem[];
    createDefaultItem?: () => TItem;
    searchPicker?: ListSearchPickerMetadata;
  };

type FieldUnwrapObjectOptionMetadata<TItem> = {
  getOptionLabel?: (item: TItem) => string;
  getOptionSubtitle?: (item: TItem) => string | undefined;
  getOptionImage?: (item: TItem) => string | undefined;
};

type FieldUnwrapObjectConfig<TItem> = FieldBaseConfig &
  FieldVisibilityConfig &
  FieldUnwrapObjectOptionMetadata<TItem> & {
    itemSchema: z.ZodMiniType<TItem>;
    default?: TItem;
    searchPicker?: ListSearchPickerMetadata;
  };

function buildTextField(config: FieldTextConfig) {
  const metadata = {
    label: config.label,
    when: config.when,
    visibility: config.visibility,
    placeholder: config.placeholder,
    inputType: "text" as const,
    isDisabled: config.isDisabled,
    classNames: config.classNames,
    ...(config.default !== undefined ? { defaultValue: config.default } : {}),
  };

  if (config.default === undefined) {
    const schema = editorField.input(z.optional(z.string()), metadata);

    return defineField<string, z.core.$ZodType, true>(schema, undefined, true, false);
  }

  const schema = editorField.input(z.string(), metadata);

  return defineField(schema, config.default, false, false);
}

function buildNumberField(config: FieldNumberConfig) {
  const responsive = resolveFieldResponsive(config);

  validateFieldDefault(config.label, responsive, config.default);

  const metadata = {
    label: config.label,
    when: config.when,
    visibility: config.visibility,
    placeholder: config.placeholder,
    inputType: "number" as const,
    classNames: config.classNames,
    deviceTuple: responsive,
    ...(config.default !== undefined ? { defaultValue: config.default } : {}),
  };

  const innerSchema = responsive ? deviceTupleSchema(z.number()) : z.number();

  if (config.default === undefined) {
    const schema = editorField.input(z.optional(innerSchema), metadata);

    return defineField<
      typeof responsive extends true ? DeviceTuple<number> : number,
      z.core.$ZodType,
      true
    >(schema, undefined, true, responsive);
  }

  const schema = editorField.input(innerSchema, metadata);

  return defineField(schema, config.default, false, responsive);
}

function buildBooleanField(config: FieldBooleanConfig) {
  const responsive = resolveFieldResponsive(config);

  validateFieldDefault(config.label, responsive, config.default);

  const metadata = {
    label: config.label,
    when: config.when,
    visibility: config.visibility,
    description: config.description,
    deviceTuple: responsive,
    ...(config.default !== undefined ? { defaultValue: config.default } : {}),
  };

  const innerSchema = responsive ? deviceTupleSchema(z.boolean()) : z.boolean();

  if (config.default === undefined) {
    const schema = editorField.switch(z.optional(innerSchema), metadata);

    return defineField<
      typeof responsive extends true ? DeviceTuple<boolean> : boolean,
      z.core.$ZodType,
      true
    >(schema, undefined, true, responsive);
  }

  const schema = editorField.switch(innerSchema, metadata);

  return defineField(schema, config.default, false, responsive);
}

function buildSelectField<TOption extends SelectOption>(config: FieldSelectConfig<TOption>) {
  const responsive = resolveFieldResponsive(config);

  validateFieldDefault(config.label, responsive, config.default);

  const optionSchema = createOptionsSchema(config.options);
  const metadata = {
    label: config.label,
    when: config.when,
    visibility: config.visibility,
    options: config.options,
    getOptionLabel: config.getOptionLabel as ((value: SelectOption) => string) | undefined,
    getOptionPreview: config.getOptionPreview as
      | ((value: SelectOption) => SelectOptionPreview)
      | undefined,
    optionGroups: config.optionGroups as readonly SelectOptionGroup[] | undefined,
    display: config.display,
    iconVariant: config.iconVariant,
    deviceTuple: responsive,
    ...(config.default !== undefined ? { defaultValue: config.default } : {}),
  };

  const innerSchema = responsive ? deviceTupleSchema(optionSchema) : optionSchema;

  if (config.default === undefined) {
    const schema = editorField.select(z.optional(innerSchema), metadata);

    return defineField<
      typeof responsive extends true ? DeviceTuple<TOption> : TOption,
      z.core.$ZodType,
      true
    >(schema, undefined, true, responsive);
  }

  const schema = editorField.select(innerSchema, metadata);

  return defineField(schema, config.default, false, responsive);
}

function buildColorField(config: FieldColorConfig) {
  const responsive = resolveFieldResponsive(config);

  validateFieldDefault(config.label, responsive, config.default);

  const metadata = {
    label: config.label,
    when: config.when,
    visibility: config.visibility,
    presets: config.presets,
    deviceTuple: responsive,
    ...(config.default !== undefined ? { defaultValue: config.default } : {}),
  };

  const innerSchema = responsive ? deviceTupleSchema(z.string()) : z.string();

  if (config.default === undefined) {
    const schema = editorField.color(z.optional(innerSchema), metadata);

    return defineField<
      typeof responsive extends true ? DeviceTuple<string> : string,
      z.core.$ZodType,
      true
    >(schema, undefined, true, responsive);
  }

  const schema = editorField.color(innerSchema, metadata);

  return defineField(schema, config.default, false, responsive);
}

function buildLinkField(config: FieldLinkConfig) {
  const metadata = {
    label: config.label,
    when: config.when,
    visibility: config.visibility,
    placeholder: config.placeholder,
    isDisabled: config.isDisabled,
    ...(config.default !== undefined ? { defaultValue: config.default } : {}),
  };

  if (config.default === undefined) {
    const schema = editorField.link(z.optional(linkSchema), metadata);

    return defineField<LinkValue, z.core.$ZodType, true>(schema, undefined, true, false);
  }

  const schema = editorField.link(linkSchema, metadata);

  return defineField(schema, config.default, false, false);
}

function buildListField<TItem>(config: FieldListConfig<TItem>) {
  const metadata = {
    label: config.label,
    when: config.when,
    visibility: config.visibility,
    getOptionLabel: config.getOptionLabel as ListEditorFieldMetadata["getOptionLabel"],
    getOptionSubtitle: config.getOptionSubtitle as ListEditorFieldMetadata["getOptionSubtitle"],
    getOptionBadge: config.getOptionBadge as ListEditorFieldMetadata["getOptionBadge"],
    getOptionImage: config.getOptionImage as ListEditorFieldMetadata["getOptionImage"],
    createDefaultItem: config.createDefaultItem as ListEditorFieldMetadata["createDefaultItem"],
    searchPicker: config.searchPicker,
    ...(config.default !== undefined ? { defaultValue: config.default } : {}),
  };

  if (config.default === undefined) {
    const schema = editorField.list(z.optional(z.array(config.itemSchema)), metadata);

    return defineField<TItem[], z.core.$ZodType, true>(schema, undefined, true, false);
  }

  const schema = editorField.list(z.array(config.itemSchema), metadata);

  return defineField(schema, config.default, false, false);
}

function buildUnwrapObjectField<TItem>(config: FieldUnwrapObjectConfig<TItem>) {
  const metadata = {
    label: config.label,
    when: config.when,
    visibility: config.visibility,
    getOptionLabel: config.getOptionLabel as UnwrapObjectEditorFieldMetadata["getOptionLabel"],
    getOptionSubtitle:
      config.getOptionSubtitle as UnwrapObjectEditorFieldMetadata["getOptionSubtitle"],
    getOptionImage: config.getOptionImage as UnwrapObjectEditorFieldMetadata["getOptionImage"],
    searchPicker: config.searchPicker,
    ...(config.default !== undefined ? { defaultValue: config.default } : {}),
  };

  if (config.default === undefined) {
    const schema = editorField.unwrapObject(z.optional(config.itemSchema), metadata);

    return defineField<TItem, z.core.$ZodType, true>(schema, undefined, true, false);
  }

  const schema = editorField.unwrapObject(config.itemSchema, metadata);

  return defineField(schema, config.default, false, false);
}

function buildCustomField<TSchema extends z.core.$ZodType>(
  config: FieldCustomConfig<z.infer<TSchema>, TSchema>,
) {
  if (config.metadata && config.render) {
    throw new Error('field.custom: use either "metadata" or "render", not both.');
  }

  if (config.render && !config.label) {
    throw new Error('field.custom: "label" is required when using "render".');
  }

  const responsive = config.responsive ?? false;
  const editorMetadata: EditorFieldMetadata | undefined = config.render
    ? {
        type: "custom",
        label: config.label!,
        when: config.when,
        visibility: config.visibility,
        deviceTuple: responsive,
        render: config.render as CustomEditorFieldMetadata["render"],
      }
    : config.metadata;

  if (config.default === undefined) {
    const innerSchema = isOptionalSchema(config.schema) ? config.schema : z.optional(config.schema);
    const schema = editorMetadata
      ? withEditorFieldMetadata(innerSchema, editorMetadata)
      : innerSchema;

    return defineField<z.infer<TSchema>, z.core.$ZodType, true>(
      schema,
      undefined,
      true,
      responsive,
    );
  }

  const schema = editorMetadata
    ? withEditorFieldMetadata(config.schema, editorMetadata)
    : config.schema;

  return defineField<z.infer<TSchema>, z.core.$ZodType, false>(
    schema,
    config.default,
    false,
    responsive,
  );
}

function buildTextareaField(config: FieldTextareaConfig) {
  const responsive = resolveFieldResponsive(config, false);

  validateFieldDefault(config.label, responsive, config.default);

  const metadata = {
    label: config.label,
    when: config.when,
    visibility: config.visibility,
    placeholder: config.placeholder,
    minRows: config.minRows,
    maxRows: config.maxRows,
    hint: config.hint,
  };

  if (config.default === undefined) {
    const schema = editorField.textarea(z.optional(z.string()), metadata);

    return defineField<string, z.core.$ZodType, true>(schema, undefined, true, false);
  }

  const metadataWithDefault = { ...metadata, defaultValue: config.default };
  const schema = editorField.textarea(z.string(), metadataWithDefault);

  return defineField(schema, config.default, false, false);
}

function fieldText(
  config: FieldTextConfig & { default?: undefined },
): FieldDefinition<string, z.core.$ZodType, true>;
function fieldText(
  config: FieldTextConfig & { default: string },
): FieldDefinition<string, z.ZodMiniType<string>>;
function fieldText(config: FieldTextConfig): FieldDefinition<string, z.core.$ZodType, boolean> {
  return buildTextField(config);
}

function fieldNumber(
  config: FieldNumberConfig & { default?: undefined; responsive: false },
): FieldDefinition<number, z.core.$ZodType, true>;
function fieldNumber(
  config: FieldNumberConfig & { default?: undefined },
): FieldDefinition<DeviceTuple<number>, z.core.$ZodType, true>;
function fieldNumber(
  config: FieldNumberConfig & { default: number; responsive: false },
): FieldDefinition<number>;
function fieldNumber(
  config: FieldNumberConfig & { default: DeviceTuple<number> },
): FieldDefinition<DeviceTuple<number>>;
function fieldNumber(
  config: FieldNumberConfig,
): FieldDefinition<number | DeviceTuple<number>, z.core.$ZodType, boolean> {
  return buildNumberField(config);
}

function fieldBoolean(
  config: FieldBooleanConfig & { default?: undefined; responsive: false },
): FieldDefinition<boolean, z.core.$ZodType, true>;
function fieldBoolean(
  config: FieldBooleanConfig & { default?: undefined },
): FieldDefinition<DeviceTuple<boolean>, z.core.$ZodType, true>;
function fieldBoolean(
  config: FieldBooleanConfig & { default: boolean; responsive: false },
): FieldDefinition<boolean, z.ZodMiniType<boolean>>;
function fieldBoolean(
  config: FieldBooleanConfig & { default: DeviceTuple<boolean> },
): FieldDefinition<DeviceTuple<boolean>, z.ZodMiniType<DeviceTuple<boolean>>>;
function fieldBoolean(
  config: FieldBooleanConfig,
): FieldDefinition<boolean | DeviceTuple<boolean>, z.core.$ZodType, boolean> {
  return buildBooleanField(config);
}

function fieldSelect<TOption extends SelectOption>(
  config: FieldSelectConfig<TOption> & { default?: undefined; responsive: false },
): FieldDefinition<TOption, z.core.$ZodType, true>;
function fieldSelect<TOption extends SelectOption>(
  config: FieldSelectConfig<TOption> & { default?: undefined },
): FieldDefinition<DeviceTuple<TOption>, z.core.$ZodType, true>;
function fieldSelect<TOption extends SelectOption>(
  config: FieldSelectConfig<TOption> & { default: TOption; responsive: false },
): FieldDefinition<TOption, z.ZodMiniType<TOption>>;
function fieldSelect<TOption extends SelectOption>(
  config: FieldSelectConfig<TOption> & { default: DeviceTuple<TOption> },
): FieldDefinition<DeviceTuple<TOption>, z.ZodMiniType<DeviceTuple<TOption>>>;
function fieldSelect<TOption extends SelectOption>(
  config: FieldSelectConfig<TOption>,
): FieldDefinition<TOption | DeviceTuple<TOption>, z.core.$ZodType, boolean> {
  return buildSelectField(config);
}

function fieldColor(
  config: FieldColorConfig & { default?: undefined; responsive: false },
): FieldDefinition<string, z.core.$ZodType, true>;
function fieldColor(
  config: FieldColorConfig & { default?: undefined },
): FieldDefinition<DeviceTuple<string>, z.core.$ZodType, true>;
function fieldColor(
  config: FieldColorConfig & { default: string; responsive: false },
): FieldDefinition<string, z.ZodMiniType<string>>;
function fieldColor(
  config: FieldColorConfig & { default: DeviceTuple<string> },
): FieldDefinition<DeviceTuple<string>, z.ZodMiniType<DeviceTuple<string>>>;
function fieldColor(
  config: FieldColorConfig,
): FieldDefinition<string | DeviceTuple<string>, z.core.$ZodType, boolean> {
  return buildColorField(config);
}

function fieldTextarea(
  config: FieldTextareaConfig & { default?: undefined },
): FieldDefinition<string, z.core.$ZodType, true>;
function fieldTextarea(
  config: FieldTextareaConfig & { default: string },
): FieldDefinition<string, z.ZodMiniType<string>>;
function fieldTextarea(
  config: FieldTextareaConfig,
): FieldDefinition<string, z.core.$ZodType, boolean> {
  return buildTextareaField(config);
}

function fieldLink(
  config: FieldLinkConfig & { default?: undefined },
): FieldDefinition<LinkValue, z.core.$ZodType, true>;
function fieldLink(
  config: FieldLinkConfig & { default: LinkValue },
): FieldDefinition<LinkValue, z.ZodMiniType<LinkValue>>;
function fieldLink(config: FieldLinkConfig): FieldDefinition<LinkValue, z.core.$ZodType, boolean> {
  return buildLinkField(config);
}

function fieldList<TItem>(
  config: FieldListConfig<TItem> & { default?: undefined },
): FieldDefinition<TItem[], z.core.$ZodType, true>;
function fieldList<TItem>(
  config: FieldListConfig<TItem> & { default: TItem[] },
): FieldDefinition<TItem[], z.ZodMiniType<TItem[]>>;
function fieldList<TItem>(
  config: FieldListConfig<TItem>,
): FieldDefinition<TItem[], z.core.$ZodType, boolean> {
  return buildListField(config);
}

function fieldUnwrapObject<TItem>(
  config: FieldUnwrapObjectConfig<TItem> & { default?: undefined },
): FieldDefinition<TItem, z.core.$ZodType, true>;
function fieldUnwrapObject<TItem>(
  config: FieldUnwrapObjectConfig<TItem> & { default: TItem },
): FieldDefinition<TItem, z.ZodMiniType<TItem>>;
function fieldUnwrapObject<TItem>(
  config: FieldUnwrapObjectConfig<TItem>,
): FieldDefinition<TItem, z.core.$ZodType, boolean> {
  return buildUnwrapObjectField(config);
}

function fieldCustom<TSchema extends z.core.$ZodType>(
  config: FieldCustomConfig<z.infer<TSchema>, TSchema> & { default?: undefined },
): FieldDefinition<z.infer<TSchema>, TSchema, true>;
function fieldCustom<TSchema extends z.core.$ZodType>(
  config: FieldCustomConfig<z.infer<TSchema>, TSchema> & { default: z.infer<TSchema> },
): FieldDefinition<z.infer<TSchema>, TSchema>;
function fieldCustom<TSchema extends z.core.$ZodType>(
  config: FieldCustomConfig<z.infer<TSchema>, TSchema>,
): FieldDefinition<z.infer<TSchema>, TSchema | z.core.$ZodType, boolean> {
  return buildCustomField(config);
}

function buildUrlField(config: FieldUrlConfig) {
  const responsive = resolveFieldResponsive(config);
  const trackAspect = config.trackAspect ?? false;

  validateFieldDefault(config.label, responsive, config.default);

  const metadata = {
    label: config.label,
    when: config.when,
    visibility: config.visibility,
    placeholder: config.placeholder,
    hint: config.hint,
    accept: config.accept,
    trackAspect,
    deviceTuple: responsive,
    ...(config.default !== undefined ? { defaultValue: config.default } : {}),
  };

  const valueSchema = trackAspect ? imageAspectValueSchema : z.string();
  const innerSchema = responsive ? deviceTupleSchema(valueSchema) : valueSchema;

  if (config.default === undefined) {
    const schema = editorField.url(z.optional(innerSchema), metadata);

    return defineField<
      typeof responsive extends true
        ? typeof trackAspect extends true
          ? DeviceTuple<ImageAspectValue>
          : DeviceTuple<string>
        : typeof trackAspect extends true
          ? ImageAspectValue
          : string,
      z.core.$ZodType,
      true
    >(schema, undefined, true, responsive);
  }

  const schema = editorField.url(innerSchema, metadata);

  return defineField(schema, config.default, false, responsive);
}

function fieldUrl(
  config: FieldUrlConfig & { trackAspect?: false; default?: undefined; responsive: false },
): FieldDefinition<string, z.core.$ZodType, true>;
function fieldUrl(
  config: FieldUrlConfig & { trackAspect?: false; default?: undefined },
): FieldDefinition<DeviceTuple<string>, z.core.$ZodType, true>;
function fieldUrl(
  config: FieldUrlConfig & { trackAspect?: false; default: string; responsive: false },
): FieldDefinition<string>;
function fieldUrl(
  config: FieldUrlConfig & { trackAspect?: false; default: DeviceTuple<string> },
): FieldDefinition<DeviceTuple<string>>;
function fieldUrl(
  config: FieldUrlConfig & { trackAspect: true; default?: undefined; responsive: false },
): FieldDefinition<ImageAspectValue, z.core.$ZodType, true>;
function fieldUrl(
  config: FieldUrlConfig & { trackAspect: true; default?: undefined },
): FieldDefinition<DeviceTuple<ImageAspectValue>, z.core.$ZodType, true>;
function fieldUrl(
  config: FieldUrlConfig & { trackAspect: true; default: ImageAspectValue; responsive: false },
): FieldDefinition<ImageAspectValue>;
function fieldUrl(
  config: FieldUrlConfig & { trackAspect: true; default: DeviceTuple<ImageAspectValue> },
): FieldDefinition<DeviceTuple<ImageAspectValue>>;
function fieldUrl(
  config: FieldUrlConfig,
): FieldDefinition<
  string | DeviceTuple<string> | ImageAspectValue | DeviceTuple<ImageAspectValue>,
  z.core.$ZodType,
  boolean
> {
  return buildUrlField(config);
}

export const field = {
  text: fieldText,
  textarea: fieldTextarea,
  url: fieldUrl,
  number: fieldNumber,
  boolean: fieldBoolean,
  select: fieldSelect,
  link: fieldLink,
  color: fieldColor,
  list: fieldList,
  unwrapObject: fieldUnwrapObject,
  custom: fieldCustom,
  infer: inferFieldValue,
};
