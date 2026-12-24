# @qubix-editor/editor/validation

Page config types, Zod schemas, and validation utilities.

## Types

| Type | Description |
| --- | --- |
| `QubixNode` | Block: `{ id, type, props, layout, styles?, children? }` (`layout` may be `{}`) |
| `PageConfig` | Page: `{ version, blocks, modals, pageSettings? }` |
| `PageConfigWithQubixNodes<Node>` | Typed page config |
| `ModalConfig` | Modal overlay config |
| `ModalConfigWithQubixNodes<Node>` | Typed modal config |
| `QubixStyles` | Optional per-device fields for fills, opacity, overflow, borders, corners and shadows |
| `DeviceStyles` | Values for the current device |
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
| `qubixStylesSchema` | Optional block style fields |
| `qubixLayoutSchema` | Full layout schema |
| `idSchema` | Block id schema |
| `textAlignSchema` | Text align enum |
| `attrSchema` | Block `attrs` sub-schema |

## Responsive styles

Each field uses a device tuple. A single value applies to both devices. A second value overrides it on mobile. A second slot of `null` disables the field on mobile. Remove that slot to restore inheritance.

```ts
const styles: QubixStyles = {
  borderRadius: [16, 8],
  backgroundColor: ["#ffffff"],
  backgroundImage: ["/cover.jpg", null],
  background: ["linear-gradient(180deg, #00000000 0%, #00000099 100%)"],
  boxShadow: ["0px 4px 12px 0px #00000033"],
}
```

Lengths use pixels and opacity ranges from 0 to 1. Corner and side values override the shared radius and width. A gradient sits above the image, with the color underneath. Store a plain image URL in `backgroundImage`. Use `backgroundSize: ["tile"]` with `backgroundTileSize` for repeating tiles.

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
