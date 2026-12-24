# @qubix-editor/editor/validation

Page config types, Zod schemas, and validation utilities.

## Types

| Type | Description |
| --- | --- |
| `QubixNode` | Block: `{ id, type, props, layout, children? }` (`layout` may be `{}`) |
| `PageConfig` | Page: `{ version, blocks, modals, pageSettings? }` |
| `PageConfigWithQubixNodes<Node>` | Typed page config |
| `ModalConfig` | Modal overlay config |
| `ModalConfigWithQubixNodes<Node>` | Typed modal config |
| `QubixLayout` | Layout settings (padding, alignment, maxWidth) |
| `DeviceLayout` | `"mobile"` \| `"desktop"` |
| `DeviceTuple<T>` | `[]` \| `[T \| null]` \| `[T \| null, T \| null]` |
| `Layout` | Legacy layout type |
| `PageSeo` | SEO metadata |
| `TextAlign` | Text alignment values |
| `EditorSchemaContract` | Schema contract interface |

## Schemas

| Export | Description |
| --- | --- |
| `pageConfigSchema` | Base page envelope |
| `qubixNodeSchema` | Generic block shape |
| `modalConfigSchema` | Modal envelope |
| `createPageConfigSchema(blockSchema, propSchemas)` | Typed page schema |
| `layoutSchema` | Layout sub-schema |
| `linkSchema` | Link sub-schema |
| `deviceTupleSchema` | Device tuple sub-schema |
| `deviceLayoutSchema` | Device layout enum |
| `qubixLayoutSchema` | Full layout schema |
| `idSchema` | Block id schema |
| `textAlignSchema` | Text align enum |
| `attrSchema` | Block `attrs` sub-schema |

## Constants

| Export | Description |
| --- | --- |
| `BASE_GAP_VALUES` | Allowed gap values |
| `GRID_COLUMNS_COUNT_VALUES` | Allowed grid column counts |

## Low-level parse

```tsx
import { pageConfigSchema } from "@qubix-editor/editor/validation";

const result = pageConfigSchema.safeParse(input);
```

Generic envelope safe-parse (no per-block prop schemas). For catalog-aware validation, use `validateConfig` from `createEditorFromCatalog` / `createRendererFromCatalog`, or `createPageConfigValidatorFromCatalog`.

## Guides

- [Page config JSON](/guides/page-config)
- [Validation & typing](/guides/validation)
