import {
  createSchemaAndDefaultsFromFields,
  createSchemaFromFields,
  field,
  type FieldDefinitionsMap,
  type InferPropsFromFieldDefinitions,
} from "@qubix-editor/editor/schema";

export const tabsCatalogProps = {
  ariaLabel: field.text({
    label: "Aria label",
    default: "Tabs",
  }),
} as const satisfies FieldDefinitionsMap;

export type TabsProps = InferPropsFromFieldDefinitions<typeof tabsCatalogProps>;

export const tabsPropsSchema = createSchemaFromFields(tabsCatalogProps);

export const { defaultProps: defaultTabsProps } =
  createSchemaAndDefaultsFromFields(tabsCatalogProps);
