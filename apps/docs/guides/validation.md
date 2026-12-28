# Validation & typing

Qubix validates page config JSON against catalog-derived Zod schemas. TypeScript types flow from field definitions through to render functions.

## Catalog-aware validation

The recommended path — validation knows your block types and prop schemas:

```tsx
const result = qubix.validateConfig(unknownInput);

if (result.success) {
  <qubix.Page config={result.data} onChange={setPageConfig}>
    <qubix.Editor />
  </qubix.Page>;
}
```

`validateConfig` returns `SafeParseResult<PageConfigWithQubixNodes<AppQubixNode>>`. On the server, `createEditorCore({ catalog, config }).validateConfig(input)` uses the same catalog schemas.

## Standalone validator

A data catalog from `/catalog` is enough for validation. Import the validator from `/catalog` on the server, or from `/runtime` in the React app.

```ts
import { createPageConfigValidatorFromCatalog } from "@qubix-editor/editor/catalog";

const validate = createPageConfigValidatorFromCatalog({ catalog: fullCatalog });
const result = validate(apiResponse);
```

## Low-level validation

For the generic page envelope without catalog typing:

```tsx
import { pageConfigSchema } from "@qubix-editor/editor/validation";

const result = pageConfigSchema.safeParse(input);
```

## Typed node union

Derive the node union from your catalog. Adding a block updates the union automatically.

```tsx
import type { CoreQubixNode, InferCatalogBlock } from "@qubix-editor/editor/catalog";
import type { customCatalog } from "./catalog";

export type AppQubixNode = CoreQubixNode | InferCatalogBlock<typeof customCatalog>;
```

Pass `AppQubixNode` to factories:

```tsx
createQubix<AppQubixNode>({ catalogGroups });
createRendererFromCatalog<AppQubixNode>({ catalog });
createEditorCore<AppQubixNode>({ catalog, config });
```

## Core types

From `@qubix-editor/editor/validation`:

| Type | Description |
| --- | --- |
| `QubixNode` | Single block: `{ id, type, props, layout, styles?, attrs?, layerTitle?, children? }` (`layout` may be `{}`) |
| `PageConfig` | Full page: `{ version, blocks, modals, vars?, pageSettings?, createdAt?, updatedAt? }` |
| `ModalConfig` | Modal block tree with optional title and width |
| `QubixLayout` | Layout settings (padding, alignment, maxWidth) |
| `DeviceTuple<T>` | `[]` \| `[T \| null]` \| `[T \| null, T \| null]` |
| `DeviceLayout` | Flat layout values resolved for one device, passed to a block component |

## Schema building blocks

| Export | Purpose |
| --- | --- |
| `pageConfigSchema` | Base page envelope |
| `qubixNodeSchema` | Generic block shape |
| `modalConfigSchema` | Modal envelope |
| `createPageConfigSchema` | Typed schema from block + prop schemas |
| `layoutSchema`, `linkSchema`, `deviceTupleSchema` | Composable sub-schemas |

## Validation workflow

1. Load JSON from API or storage
2. Call `validateConfig(input)` to check the catalog and fill in missing `version` and `modals`. Duplicate block IDs across the page and its modals fail validation.
3. On success, pass `result.data` to `qubix.Page` or `renderPage`
4. On failure, surface `result.error` to the user or log

Never render unvalidated config in production.

## Related

- [Page config JSON](/guides/page-config) — JSON shape
- [Field schema](/guides/field-schema) — prop schemas from fields
- [Catalog & custom blocks](/guides/catalog) — typed unions
- [@qubix-editor/editor/validation](/api/validation) — validators and page config types

## Checking JSON in the editor

Open **JSON** to view and copy the entire page, including nested blocks, settings and all modals.
Validation runs automatically as you edit. Syntax errors include line and column numbers.
Once the JSON parses, the panel lists all catalog errors with field paths.
**Apply** validates again and replaces the page in one undoable step. Saving and publishing remain separate.
Switching tabs keeps your edits. **Reset** reloads the current page into the text field.
Use `defaultTab="json"` to open the editor on this tab.
