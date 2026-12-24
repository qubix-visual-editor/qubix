/**
 * Pipeline: Zod prop schema + `EditorFieldMetadata` (via `EDITOR_FIELD_METADATA_KEY`)
 * → schema introspection → `CharacteristicsFieldConfig` for the sidebar form.
 *
 * Catalog authors declare fields with `field.*` in schema; this factory turns those
 * annotated Zod schemas into UI field configs consumed by Characteristics.
 */
import {
  EDITOR_FIELD_METADATA_KEY,
  type ColorEditorFieldMetadata,
  type CustomEditorFieldMetadata,
  type EditorFieldMetadata,
  type InputEditorFieldMetadata,
  type LinkEditorFieldMetadata,
  type ListEditorFieldMetadata,
  type SelectEditorFieldMetadata,
  type SelectOptionPreview,
  type SwitchEditorFieldMetadata,
  type TextareaEditorFieldMetadata,
  type UrlEditorFieldMetadata,
  type UnwrapObjectEditorFieldMetadata,
} from "@/schema/editorFields";

import {
  getArrayElementSchema,
  getObjectShape,
  getSchemaShape,
  isZodOptionalSchema,
} from "../schema/schemaIntrospection";
import {
  type BlockProps,
  type CharacteristicsContext,
  type CharacteristicsFieldConfig,
  type CharacteristicValue,
  type ListItemCharacteristicsFieldConfig,
  createCharacteristicsFields,
} from "../types";

type NonListEditorFieldMetadata = Exclude<
  EditorFieldMetadata,
  ListEditorFieldMetadata | UnwrapObjectEditorFieldMetadata | CustomEditorFieldMetadata
>;
type FieldMetadataProps =
  | {
      type: "select";
      options: readonly SelectEditorFieldMetadata["options"][number][];
      getOptionLabel?: SelectEditorFieldMetadata["getOptionLabel"];
      getOptionPreview?: SelectEditorFieldMetadata["getOptionPreview"];
      optionGroups?: SelectEditorFieldMetadata["optionGroups"];
      display?: SelectEditorFieldMetadata["display"];
      iconVariant?: SelectEditorFieldMetadata["iconVariant"];
    }
  | {
      type: "switch";
      description?: SwitchEditorFieldMetadata["description"];
    }
  | {
      type: "input";
      inputType?: InputEditorFieldMetadata["inputType"];
      placeholder?: InputEditorFieldMetadata["placeholder"];
      isDisabled?: InputEditorFieldMetadata["isDisabled"];
      parse?: InputEditorFieldMetadata["parse"];
      classNames?: InputEditorFieldMetadata["classNames"];
    }
  | {
      type: "textarea";
      placeholder?: TextareaEditorFieldMetadata["placeholder"];
      minRows?: TextareaEditorFieldMetadata["minRows"];
      maxRows?: TextareaEditorFieldMetadata["maxRows"];
      hint?: TextareaEditorFieldMetadata["hint"];
    }
  | {
      type: "url";
      placeholder?: UrlEditorFieldMetadata["placeholder"];
      hint?: UrlEditorFieldMetadata["hint"];
      accept?: UrlEditorFieldMetadata["accept"];
      trackAspect?: UrlEditorFieldMetadata["trackAspect"];
    }
  | {
      type: "link";
      placeholder?: LinkEditorFieldMetadata["placeholder"];
      isDisabled?: LinkEditorFieldMetadata["isDisabled"];
    }
  | {
      type: "color";
      presets?: ColorEditorFieldMetadata["presets"];
    };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function fieldIdentityProps<TDefault, TCtx = CharacteristicsContext>(args: {
  key: string;
  label: string;
  defaultValue: TDefault;
  fieldSchema: unknown;
  when?: (ctx: TCtx) => boolean;
  deviceTuple?: boolean;
}) {
  return {
    key: args.key,
    label: args.label,
    defaultValue: args.defaultValue,
    isOptional: isZodOptionalSchema(args.fieldSchema),
    when: args.when,
    ...(args.deviceTuple ? { responsive: true as const } : {}),
  };
}

function getEditorMetadata(schema: unknown): EditorFieldMetadata | undefined {
  if (!isRecord(schema)) return undefined;
  const metadata = Object.getOwnPropertyDescriptor(schema, EDITOR_FIELD_METADATA_KEY)?.value;
  if (!isRecord(metadata) || typeof metadata.type !== "string") {
    return undefined;
  }

  if (metadata.type === "unwrapObject") {
    return metadata as UnwrapObjectEditorFieldMetadata;
  }

  if (typeof metadata.label !== "string") {
    return undefined;
  }

  if (metadata.type === "select" && Array.isArray(metadata.options)) {
    return metadata as SelectEditorFieldMetadata;
  }

  if (metadata.type === "custom" && typeof metadata.render === "function") {
    return metadata as CustomEditorFieldMetadata;
  }

  if (
    metadata.type === "switch" ||
    metadata.type === "input" ||
    metadata.type === "textarea" ||
    metadata.type === "url" ||
    metadata.type === "link" ||
    metadata.type === "image" ||
    metadata.type === "color" ||
    metadata.type === "list"
  ) {
    return metadata as
      | SwitchEditorFieldMetadata
      | InputEditorFieldMetadata
      | TextareaEditorFieldMetadata
      | UrlEditorFieldMetadata
      | LinkEditorFieldMetadata
      | ColorEditorFieldMetadata
      | ListEditorFieldMetadata;
  }

  return undefined;
}

function getSchemaDefaultValue(schema: unknown): unknown {
  const metadata = getEditorMetadata(schema);
  if (metadata && "defaultValue" in metadata && metadata.defaultValue !== undefined) {
    return metadata.defaultValue;
  }

  if (!isRecord(schema)) return undefined;

  const zodDef = isRecord(schema._zod) && isRecord(schema._zod.def) ? schema._zod.def : undefined;
  const def =
    zodDef ??
    (isRecord(schema.def) ? schema.def : undefined) ??
    (isRecord(schema._def) ? schema._def : undefined);

  if (!def || def.type !== "default" || !("defaultValue" in def)) {
    return undefined;
  }

  return def.defaultValue;
}

function getListItemDefaultTemplate(defaultValue: unknown): Record<string, unknown> | undefined {
  if (!Array.isArray(defaultValue)) return undefined;

  const [firstItem] = defaultValue;
  return isRecord(firstItem) ? firstItem : undefined;
}

function getFieldMetadataProps(metadata: NonListEditorFieldMetadata): FieldMetadataProps {
  switch (metadata.type) {
    case "select":
      return {
        type: "select",
        options: metadata.options,
        getOptionLabel: metadata.getOptionLabel,
        getOptionPreview: metadata.getOptionPreview,
        optionGroups: metadata.optionGroups,
        display: metadata.display,
        iconVariant: metadata.iconVariant,
      };
    case "switch":
      return {
        type: "switch",
        description: metadata.description,
      };
    case "input":
      return {
        type: "input",
        inputType: metadata.inputType,
        placeholder: metadata.placeholder,
        isDisabled: metadata.isDisabled,
        parse: metadata.parse,
        classNames: metadata.classNames,
      };
    case "textarea":
      return {
        type: "textarea",
        placeholder: metadata.placeholder,
        minRows: metadata.minRows,
        maxRows: metadata.maxRows,
        hint: metadata.hint,
      };
    case "url":
      return {
        type: "url",
        placeholder: metadata.placeholder,
        hint: metadata.hint,
        accept: metadata.accept,
        trackAspect: metadata.trackAspect,
      };
    case "link":
      return {
        type: "link",
        placeholder: metadata.placeholder,
        isDisabled: metadata.isDisabled,
      };
    case "color":
      return {
        type: "color",
        presets: metadata.presets,
      };
  }
}

function createListItemFields(
  itemSchema: unknown,
  defaultTemplate?: Record<string, unknown>,
): ListItemCharacteristicsFieldConfig[] {
  return Object.entries(getSchemaShape(itemSchema)).flatMap(([fieldKey, fieldSchema]) => {
    const metadata = getEditorMetadata(fieldSchema);
    if (!metadata || metadata.type === "unwrapObject" || metadata.type === "custom") return [];

    const when = metadata.when as ((ctx: CharacteristicsContext) => boolean) | undefined;
    const schemaDefaultValue = getSchemaDefaultValue(fieldSchema);
    const nestedDefaultValue =
      defaultTemplate?.[fieldKey] ??
      (metadata.type === "list" && "defaultValue" in metadata ? metadata.defaultValue : undefined);

    if (metadata.type === "list") {
      const itemDefaultTemplate = getListItemDefaultTemplate(nestedDefaultValue);
      const nestedItemSchema = getArrayElementSchema(fieldSchema);

      return [
        {
          type: "list" as const,
          ...fieldIdentityProps({
            key: fieldKey,
            label: metadata.label,
            defaultValue: nestedDefaultValue,
            fieldSchema,
            when,
          }),
          itemFields: createListItemFields(nestedItemSchema, itemDefaultTemplate),
          createDefaultItem: metadata.createDefaultItem,
          getOptionLabel: metadata.getOptionLabel,
          getOptionSubtitle: metadata.getOptionSubtitle,
          getOptionBadge: metadata.getOptionBadge,
          getOptionImage: metadata.getOptionImage,
          searchPicker: metadata.searchPicker,
        },
      ];
    }

    return [
      {
        ...fieldIdentityProps({
          key: fieldKey,
          label: metadata.label,
          defaultValue:
            schemaDefaultValue !== undefined ? schemaDefaultValue : defaultTemplate?.[fieldKey],
          fieldSchema,
          when,
          deviceTuple: metadata.deviceTuple,
        }),
        ...getFieldMetadataProps(metadata),
      } as ListItemCharacteristicsFieldConfig,
    ];
  });
}

function createField<T extends string, K extends keyof BlockProps<T>>(
  key: K,
  metadata: NonListEditorFieldMetadata,
  defaultValue: BlockProps<T>[K] | undefined,
  fieldSchema: unknown,
): CharacteristicsFieldConfig<T> {
  const fields = createCharacteristicsFields<T>();
  const when = metadata.when as ((ctx: CharacteristicsContext<T>) => boolean) | undefined;
  const baseField = {
    ...fieldIdentityProps<BlockProps<T>[K] | undefined, CharacteristicsContext<T>>({
      key: String(key),
      label: metadata.label,
      defaultValue,
      fieldSchema,
      when,
      deviceTuple: metadata.deviceTuple,
    }),
    key,
  };
  const metadataProps = getFieldMetadataProps(metadata);

  switch (metadataProps.type) {
    case "select":
      return fields.select({
        ...baseField,
        options: metadataProps.options as readonly Extract<
          CharacteristicValue<T, K>,
          string | number
        >[],
        getOptionLabel: metadataProps.getOptionLabel as
          | ((value: Extract<CharacteristicValue<T, K>, string | number>) => string)
          | undefined,
        getOptionPreview: metadataProps.getOptionPreview as
          | ((value: Extract<CharacteristicValue<T, K>, string | number>) => SelectOptionPreview)
          | undefined,
        optionGroups: metadataProps.optionGroups,
        display: metadataProps.display,
        iconVariant: metadataProps.iconVariant,
      }) as CharacteristicsFieldConfig<T>;
    case "switch":
      return fields.switch({
        ...baseField,
        description: metadataProps.description,
      }) as CharacteristicsFieldConfig<T>;
    case "input":
      return fields.input({
        ...baseField,
        inputType: metadataProps.inputType,
        placeholder: metadataProps.placeholder,
        isDisabled: metadataProps.isDisabled,
        parse: metadataProps.parse as
          | ((raw: string) => CharacteristicValue<T, K> | undefined)
          | undefined,
        classNames: metadataProps.classNames,
      }) as CharacteristicsFieldConfig<T>;
    case "textarea":
      return fields.textarea({
        ...baseField,
        placeholder: metadataProps.placeholder,
        minRows: metadataProps.minRows,
        maxRows: metadataProps.maxRows,
        hint: metadataProps.hint,
      }) as CharacteristicsFieldConfig<T>;
    case "url":
      return fields.url({
        ...baseField,
        placeholder: metadataProps.placeholder,
        hint: metadataProps.hint,
        accept: metadataProps.accept,
        trackAspect: metadataProps.trackAspect,
      }) as CharacteristicsFieldConfig<T>;
    case "link":
      return fields.link({
        ...baseField,
        placeholder: metadataProps.placeholder,
        isDisabled: metadataProps.isDisabled,
      }) as CharacteristicsFieldConfig<T>;
    case "color":
      return fields.color({
        ...baseField,
        presets: metadataProps.presets,
      }) as CharacteristicsFieldConfig<T>;
  }

  throw new Error(`Unsupported editor field metadata: ${(metadataProps as { type: string }).type}`);
}

function createFieldsRecursively<T extends string>(
  schema: unknown,
  defaultProps: unknown,
  pathPrefix = "",
  options?: { allowInput?: boolean; allowTextarea?: boolean },
): CharacteristicsFieldConfig<T>[] {
  const allowInput = options?.allowInput ?? false;
  const allowTextarea = options?.allowTextarea ?? false;

  return Object.entries(getSchemaShape(schema)).flatMap(([fieldKey, fieldSchema]) => {
    const metadata = getEditorMetadata(fieldSchema);
    const fullKey = pathPrefix ? `${pathPrefix}.${fieldKey}` : fieldKey;
    const nestedDefaultValue = isRecord(defaultProps) ? defaultProps[fieldKey] : undefined;

    if (!metadata) {
      return [];
    }

    if (metadata.type === "unwrapObject") {
      const nestedShape = getObjectShape(fieldSchema);

      if (!nestedShape) return [];

      const searchPicker = metadata.searchPicker;

      if (searchPicker) {
        const fields = createCharacteristicsFields<T>();
        const when = metadata.when as ((ctx: CharacteristicsContext<T>) => boolean) | undefined;
        const key = fullKey as keyof BlockProps<T>;
        const defaultValue = nestedDefaultValue as BlockProps<T>[typeof key];

        return [
          fields.object({
            ...fieldIdentityProps<BlockProps<T>[typeof key] | undefined, CharacteristicsContext<T>>(
              {
                key: fullKey,
                label: metadata.label ?? fieldKey,
                defaultValue,
                fieldSchema,
                when,
              },
            ),
            key,
            itemFields: createListItemFields(
              fieldSchema,
              isRecord(nestedDefaultValue) ? nestedDefaultValue : undefined,
            ),
            getOptionLabel: metadata.getOptionLabel,
            getOptionSubtitle: metadata.getOptionSubtitle,
            getOptionImage: metadata.getOptionImage,
            searchPicker,
          }) as CharacteristicsFieldConfig<T>,
        ];
      }

      return createFieldsRecursively<T>(fieldSchema, nestedDefaultValue, fullKey, {
        allowInput: true,
        allowTextarea: true,
      });
    }

    const key = fullKey as keyof BlockProps<T>;

    if (metadata.type === "list") {
      const fields = createCharacteristicsFields<T>();
      const when = metadata.when as ((ctx: CharacteristicsContext<T>) => boolean) | undefined;
      const itemSchema = getArrayElementSchema(fieldSchema);
      const defaultValue = nestedDefaultValue as BlockProps<T>[typeof key];
      const itemDefaultTemplate = getListItemDefaultTemplate(defaultValue);

      return [
        fields.list({
          ...fieldIdentityProps<BlockProps<T>[typeof key] | undefined, CharacteristicsContext<T>>({
            key: fullKey,
            label: metadata.label,
            defaultValue,
            fieldSchema,
            when,
          }),
          key,
          itemFields: createListItemFields(itemSchema, itemDefaultTemplate),
          createDefaultItem: metadata.createDefaultItem,
          getOptionLabel: metadata.getOptionLabel,
          getOptionSubtitle: metadata.getOptionSubtitle,
          getOptionBadge: metadata.getOptionBadge,
          getOptionImage: metadata.getOptionImage,
          searchPicker: metadata.searchPicker,
        }) as CharacteristicsFieldConfig<T>,
      ];
    }

    if (metadata.type === "custom") {
      if (!allowInput && metadata.visibility !== true) {
        return [];
      }

      const when = metadata.when as ((ctx: CharacteristicsContext<T>) => boolean) | undefined;

      return [
        {
          type: "custom",
          label: metadata.label,
          when,
          render: metadata.render,
        } as CharacteristicsFieldConfig<T>,
      ];
    }

    if (
      metadata.type === "input" &&
      !allowInput &&
      metadata.inputType !== "number" &&
      metadata.visibility !== true
    ) {
      // Temporarily hide simple input fields in sidebar because they are edited on canvas.
      // return [createField(key, metadata, nestedDefaultValue as BlockProps<T>[typeof key])];
      return [];
    }

    if (metadata.type === "textarea" && !allowTextarea && metadata.visibility !== true) {
      // Temporarily hide textarea fields in sidebar because they are edited on canvas.
      // return [createField(key, metadata, nestedDefaultValue as BlockProps<T>[typeof key])];
      return [];
    }

    return [
      createField(key, metadata, nestedDefaultValue as BlockProps<T>[typeof key], fieldSchema),
    ];
  });
}

export function createFieldsFromSchema<T extends string>(
  schema: unknown,
  defaultProps: Partial<BlockProps<T>> = {},
): CharacteristicsFieldConfig<T>[] {
  return createFieldsRecursively<T>(schema, defaultProps);
}
