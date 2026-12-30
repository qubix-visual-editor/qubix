import * as z from "zod/mini";

import {
  EDITOR_FIELD_METADATA_KEY,
  type ColorEditorFieldMetadata,
  type EditorFieldMetadata,
  type InputEditorFieldMetadata,
  type LinkEditorFieldMetadata,
  type ListEditorFieldMetadata,
  type SelectEditorFieldMetadata,
  type SelectOption,
  type SwitchEditorFieldMetadata,
  type TextareaEditorFieldMetadata,
  type UnwrapObjectEditorFieldMetadata,
  type UrlEditorFieldMetadata,
} from "./editorFieldTypes";

const editorFieldMetadata = new WeakMap<z.core.$ZodType, EditorFieldMetadata>();

export function withEditorFieldMetadata<T extends z.core.$ZodType>(
  schema: T,
  metadata: EditorFieldMetadata,
): T {
  editorFieldMetadata.set(schema, metadata);

  const existingDescriptor = Object.getOwnPropertyDescriptor(schema, EDITOR_FIELD_METADATA_KEY);

  if (existingDescriptor) {
    if (existingDescriptor.configurable) {
      Object.defineProperty(schema, EDITOR_FIELD_METADATA_KEY, {
        value: metadata,
        configurable: true,
        enumerable: false,
        writable: true,
      });
    }

    return schema;
  }

  Object.defineProperty(schema, EDITOR_FIELD_METADATA_KEY, {
    value: metadata,
    configurable: true,
    enumerable: false,
    writable: true,
  });

  return schema;
}

export type FieldDefinition<
  TValue = unknown,
  TSchema extends z.core.$ZodType = z.core.$ZodType,
  TOptional extends boolean = false,
> = {
  // Optional fields have no default from which TypeScript can infer TValue.
  readonly __valueType?: TValue;
  schema: TSchema;
  defaultValue: TOptional extends true ? undefined : TValue;
  isOptional: TOptional;
  /** When true, prop is stored as `[T]` or `[T, T]` in JSON. */
  responsive: boolean;
  optional(): FieldDefinition<TValue, z.core.$ZodType, true>;
};

export type FieldDefinitionsMap = Record<
  string,
  FieldDefinition<unknown, z.core.$ZodType, boolean>
>;

export type InferFieldValue<TField extends FieldDefinition<unknown, z.core.$ZodType, boolean>> =
  TField extends FieldDefinition<infer TValue, z.core.$ZodType, infer TOptional>
    ? TOptional extends true
      ? TValue | undefined
      : TValue
    : never;

export type InferPropsFromFieldDefinitions<TFields extends FieldDefinitionsMap> = {
  [K in keyof TFields as TFields[K] extends FieldDefinition<unknown, z.core.$ZodType, true>
    ? never
    : K]: InferFieldValue<TFields[K]>;
} & {
  [K in keyof TFields as TFields[K] extends FieldDefinition<unknown, z.core.$ZodType, true>
    ? K
    : never]?: InferFieldValue<TFields[K]>;
};

export type InferFieldSchemaShape<TFields extends FieldDefinitionsMap> = {
  [K in keyof TFields]: TFields[K]["schema"];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getZodDef(schema: unknown): Record<string, unknown> | undefined {
  if (!isRecord(schema)) return undefined;

  if (isRecord(schema._zod) && isRecord(schema._zod.def)) {
    return schema._zod.def;
  }

  if (isRecord(schema.def)) {
    return schema.def;
  }

  if (isRecord(schema._def)) {
    return schema._def;
  }

  return undefined;
}

export function isOptionalSchema(schema: z.core.$ZodType): boolean {
  return getZodDef(schema)?.type === "optional";
}

function getMetadataDefaultValue(metadata: EditorFieldMetadata): unknown {
  return "defaultValue" in metadata ? metadata.defaultValue : undefined;
}

function reattachEditorMetadata(
  innerSchema: z.core.$ZodType,
  metadata: EditorFieldMetadata,
): z.core.$ZodType {
  switch (metadata.type) {
    case "select":
      return editorField.select(innerSchema, {
        label: metadata.label,
        when: metadata.when,
        visibility: metadata.visibility,
        defaultValue: getMetadataDefaultValue(metadata),
        deviceTuple: metadata.deviceTuple,
        options: metadata.options,
        getOptionLabel: metadata.getOptionLabel,
        getOptionPreview: metadata.getOptionPreview,
        optionGroups: metadata.optionGroups,
        display: metadata.display,
        iconVariant: metadata.iconVariant,
      });
    case "switch":
      return editorField.switch(innerSchema, {
        label: metadata.label,
        when: metadata.when,
        visibility: metadata.visibility,
        defaultValue: getMetadataDefaultValue(metadata),
        deviceTuple: metadata.deviceTuple,
        description: metadata.description,
      });
    case "input":
      return editorField.input(innerSchema, {
        label: metadata.label,
        when: metadata.when,
        visibility: metadata.visibility,
        defaultValue: getMetadataDefaultValue(metadata),
        deviceTuple: metadata.deviceTuple,
        placeholder: metadata.placeholder,
        inputType: metadata.inputType,
        isDisabled: metadata.isDisabled,
        parse: metadata.parse,
        classNames: metadata.classNames,
      });
    case "textarea":
      return editorField.textarea(innerSchema, {
        label: metadata.label,
        when: metadata.when,
        visibility: metadata.visibility,
        defaultValue: getMetadataDefaultValue(metadata),
        placeholder: metadata.placeholder,
        minRows: metadata.minRows,
        maxRows: metadata.maxRows,
        hint: metadata.hint,
      });
    case "url":
      return editorField.url(innerSchema, {
        label: metadata.label,
        when: metadata.when,
        visibility: metadata.visibility,
        defaultValue: getMetadataDefaultValue(metadata),
        deviceTuple: metadata.deviceTuple,
        placeholder: metadata.placeholder,
        hint: metadata.hint,
        accept: metadata.accept,
        trackAspect: metadata.trackAspect,
      });
    case "link":
      return editorField.link(innerSchema, {
        label: metadata.label,
        when: metadata.when,
        visibility: metadata.visibility,
        defaultValue: getMetadataDefaultValue(metadata),
        placeholder: metadata.placeholder,
        isDisabled: metadata.isDisabled,
      });
    case "color":
      return editorField.color(innerSchema, {
        label: metadata.label,
        when: metadata.when,
        visibility: metadata.visibility,
        defaultValue: getMetadataDefaultValue(metadata),
        deviceTuple: metadata.deviceTuple,
        presets: metadata.presets,
      });
    case "list":
      return editorField.list(innerSchema, {
        label: metadata.label,
        when: metadata.when,
        visibility: metadata.visibility,
        defaultValue: getMetadataDefaultValue(metadata),
        getOptionLabel: metadata.getOptionLabel,
        getOptionSubtitle: metadata.getOptionSubtitle,
        getOptionBadge: metadata.getOptionBadge,
        getOptionImage: metadata.getOptionImage,
        searchPicker: metadata.searchPicker,
      });
    case "unwrapObject":
      return editorField.unwrapObject(innerSchema, {
        label: metadata.label,
        when: metadata.when,
        getOptionLabel: metadata.getOptionLabel,
        getOptionSubtitle: metadata.getOptionSubtitle,
        getOptionImage: metadata.getOptionImage,
        searchPicker: metadata.searchPicker,
      });
    default:
      return withEditorFieldMetadata(innerSchema, metadata);
  }
}

function makeFieldOptional<TValue, TSchema extends z.core.$ZodType>(
  fieldDef: Pick<FieldDefinition<TValue, TSchema>, "schema" | "responsive">,
): FieldDefinition<TValue, z.core.$ZodType, true> {
  const metadata = getEditorFieldMetadata(fieldDef.schema);
  const optionalInner = isOptionalSchema(fieldDef.schema)
    ? fieldDef.schema
    : z.optional(fieldDef.schema);
  const schema = metadata ? reattachEditorMetadata(optionalInner, metadata) : optionalInner;

  return defineField<TValue, z.core.$ZodType, true>(schema, undefined, true, fieldDef.responsive);
}

export function defineField<
  TValue,
  TSchema extends z.core.$ZodType = z.core.$ZodType,
  TOptional extends boolean = false,
>(
  schema: TSchema,
  defaultValue: TOptional extends true ? undefined : TValue,
  isOptional: TOptional = false as TOptional,
  responsive = false,
): FieldDefinition<TValue, TSchema, TOptional> {
  const fieldDef = {
    schema,
    defaultValue,
    isOptional,
    responsive,
    optional(): FieldDefinition<TValue, z.core.$ZodType, true> {
      if (isOptional) {
        return { ...fieldDef, isOptional: true, defaultValue: undefined };
      }

      return makeFieldOptional<TValue, TSchema>(fieldDef);
    },
  };

  return fieldDef;
}

export function createOptionsSchema<TOption extends SelectOption>(
  options: readonly TOption[],
): z.ZodMiniType<TOption> {
  if (options.length < 2) {
    throw new Error("Select field requires at least two options");
  }

  const [first, second, ...rest] = options.map((option) => z.literal(option));

  return z.union([first, second, ...rest]) as z.ZodMiniType<TOption>;
}

export function parseNumberInput(raw: string): number | undefined {
  const parsed = Number(raw);

  return Number.isFinite(parsed) ? parsed : undefined;
}

export const editorField = {
  select: <T extends z.core.$ZodType>(
    schema: T,
    metadata: Omit<SelectEditorFieldMetadata, "type">,
  ): T => withEditorFieldMetadata(schema, { ...metadata, type: "select" }),
  switch: <T extends z.core.$ZodType>(
    schema: T,
    metadata: Omit<SwitchEditorFieldMetadata, "type">,
  ): T => withEditorFieldMetadata(schema, { ...metadata, type: "switch" }),
  input: <T extends z.core.$ZodType>(
    schema: T,
    metadata: Omit<InputEditorFieldMetadata, "type">,
  ): T => {
    const normalizedMetadata: InputEditorFieldMetadata =
      metadata.inputType === "number" && metadata.parse === undefined
        ? { ...metadata, parse: parseNumberInput, type: "input" }
        : { ...metadata, type: "input" };

    return withEditorFieldMetadata(schema, normalizedMetadata);
  },
  textarea: <T extends z.core.$ZodType>(
    schema: T,
    metadata: Omit<TextareaEditorFieldMetadata, "type">,
  ): T => withEditorFieldMetadata(schema, { ...metadata, type: "textarea" }),
  url: <T extends z.core.$ZodType>(schema: T, metadata: Omit<UrlEditorFieldMetadata, "type">): T =>
    withEditorFieldMetadata(schema, { ...metadata, type: "url" }),
  link: <T extends z.core.$ZodType>(
    schema: T,
    metadata: Omit<LinkEditorFieldMetadata, "type">,
  ): T => withEditorFieldMetadata(schema, { ...metadata, type: "link" }),
  color: <T extends z.core.$ZodType>(
    schema: T,
    metadata: Omit<ColorEditorFieldMetadata, "type">,
  ): T => withEditorFieldMetadata(schema, { ...metadata, type: "color" }),
  list: <T extends z.core.$ZodType>(
    schema: T,
    metadata: Omit<ListEditorFieldMetadata, "type">,
  ): T => withEditorFieldMetadata(schema, { ...metadata, type: "list" }),
  unwrapObject: <T extends z.core.$ZodType>(
    schema: T,
    metadata: Omit<UnwrapObjectEditorFieldMetadata, "type"> = {},
  ): T => withEditorFieldMetadata(schema, { ...metadata, type: "unwrapObject" }),
};

export function createSchemaAndDefaultsFromFields<TFields extends FieldDefinitionsMap>(
  fields: TFields,
): {
  schema: z.ZodMiniObject<InferFieldSchemaShape<TFields>>;
  defaultProps: InferPropsFromFieldDefinitions<TFields>;
} {
  const schema = createSchemaFromFields(fields);
  const defaultProps: Record<string, unknown> = {};

  for (const [key, item] of Object.entries(fields)) {
    if (item.isOptional) continue;

    if (item.defaultValue === undefined) continue;

    defaultProps[key] = item.defaultValue;
  }

  return {
    schema,
    defaultProps: defaultProps as InferPropsFromFieldDefinitions<TFields>,
  };
}

function mapFieldSchemas<TFields extends FieldDefinitionsMap>(
  fields: TFields,
): InferFieldSchemaShape<TFields> {
  const schemaShape = {} as InferFieldSchemaShape<TFields>;

  for (const key in fields) {
    schemaShape[key] = fields[key].schema;
  }

  return schemaShape;
}

export function createSchemaFromFields<TFields extends FieldDefinitionsMap>(
  fields: TFields,
): z.ZodMiniObject<InferFieldSchemaShape<TFields>> {
  return z.object(mapFieldSchemas(fields));
}

export function getEditorFieldMetadata(schema: z.core.$ZodType): EditorFieldMetadata | undefined {
  return editorFieldMetadata.get(schema);
}
