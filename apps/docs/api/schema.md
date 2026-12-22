# @qubix-editor/editor/schema

Field builders for catalog prop definitions and schema helpers.

## Field builders

| Builder | Editor control |
| --- | --- |
| `field.text(options)` | Auto-height text field |
| `field.textarea(options)` | Multi-line input with auto height |
| `field.url(options)` | URL input (add `accept: ["image/*"]` for image upload) |
| `field.number(options)` | Number input |
| `field.boolean(options)` | Switch |
| `field.select(options)` | Dropdown |
| `field.link(options)` | Link editor |
| `field.color(options)` | Color picker |
| `field.list(options)` | Repeatable list (`createDefaultItem?: () => TItem`) |
| `field.unwrapObject(options)` | Nested object |
| `field.custom(options)` | Custom render (`render(ctx: CustomFieldRenderContext)`) |
| `field.infer(schema)` | Wrap an existing Zod schema as a field (no dedicated sidebar control) |

## Schema helpers

| Export | Description |
| --- | --- |
| `createSchemaFromFields(fields)` | Zod object from field map |
| `createSchemaAndDefaultsFromFields(fields)` | Schema + default values |
| `createGridColumnsCountField(options)` | Grid columns select field |
| `imageAspectValueSchema` | Image aspect ratio schema |
| `isImageAspectValue(value)` | Type guard for aspect value |
| `ImageAspectValue` | Aspect value type for `trackAspect` URL fields |

## URL field value

`field.url(options)` stores:

- a string URL by default
- an object `{ url: string, aspect?: string }` when `trackAspect: true`

With `responsive: true` (schema metadata `deviceTuple`) it stores `DeviceTuple` of the same value shape (`[]`, `[value]`, or `[desktop, mobile]`; slots may be `null`). See [Field schema — Responsive props](/guides/field-schema#responsive-props-device-tuples).

## CustomFieldRenderContext

Passed to `field.custom({ render })`:

```ts
type SetPropOptions = {
  responsive?: boolean;
  defaultValue?: unknown;
  /** When false, clear resets to `defaultValue` instead of deleting the key. */
  isOptional?: boolean;
};

type CustomFieldRenderContext = {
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
```

See [Field schema — Custom fields](/guides/field-schema#custom-fields) and [Clearing values](/guides/field-schema#clearing-values-optional-vs-required).

## Type inference

```tsx
import { field, type InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";

export const myProps = {
  heading: field.text({ default: "Hello" }),
} as const;

export type MyProps = InferPropsFromFieldDefinitions<typeof myProps>;
```

## Field metadata types

| Type | Description |
| --- | --- |
| `FieldDefinition` | Single field definition |
| `FieldDefinitionsMap` | Map of field name → definition |
| `InferPropsFromFieldDefinitions` | Infer props type from field map |
| `InferFieldValue` / `InferFieldSchemaShape` / `ResolvedFieldValue` | Per-field inference helpers |
| `EditorFieldMetadata` | Union of field metadata shapes |
| `InputEditorFieldMetadata` | Text / number input options |
| `TextareaEditorFieldMetadata` | Textarea options |
| `SwitchEditorFieldMetadata` | Boolean switch options |
| `SelectEditorFieldMetadata` | Select field options |
| `ListEditorFieldMetadata` | List field options (`createDefaultItem?: () => unknown`, option labels, `searchPicker`) |
| `ListSearchPickerMetadata` | List search picker config |
| `UrlEditorFieldMetadata` | URL/file field options |
| `LinkEditorFieldMetadata` | Link field options |
| `ColorEditorFieldMetadata` | Color field options |
| `UnwrapObjectEditorFieldMetadata` | Nested object field options |
| `CustomEditorFieldMetadata` | Custom field render |
| `CustomFieldRenderContext` | Context passed to `field.custom` `render` |

## Re-exports from validation

`@qubix-editor/editor/schema` also re-exports validation types (`DeviceLayout`, `DeviceTuple`, etc.). Prefer `@qubix-editor/editor/validation` for page config types and `@qubix-editor/editor/schema` for field builders.

## Guides

- [Field schema](/guides/field-schema)
- [Catalog & custom blocks](/guides/catalog)
