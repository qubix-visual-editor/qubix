# Validation & typing

Qubix validates page config JSON against catalog-derived Zod schemas. TypeScript types flow from field definitions through to render functions.

## Catalog-aware validation

The recommended path — validation knows your block types and prop schemas:

```tsx
const editor = createEditorFromCatalog<AppQubixNode>({ catalogGroups });

const result = editor.validateConfig(unknownInput);

if (result.success) {
  <editor.Provider config={result.data} onChange={setPageConfig}>
    <editor.Controls />
  </editor.Provider>;
}
```

`validateConfig` returns `SafeParseResult<PageConfigWithQubixNodes<AppQubixNode>>`.

## Standalone validator

```tsx
import { createPageConfigValidatorFromCatalog } from "@qubix-editor/editor/runtime";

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

Define an app-level union for end-to-end inference:

```tsx
import type { CoreQubixNode } from "@qubix-editor/editor/catalog";
import type { QubixNode } from "@qubix-editor/editor/validation";
import type { InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";

type HeroSectionProps = InferPropsFromFieldDefinitions<typeof heroSectionCatalogProps>;
type CustomQubixNode = QubixNode<"docHeroSection", HeroSectionProps>;

export type AppQubixNode = CoreQubixNode | CustomQubixNode;
```

Pass `AppQubixNode` to factories:

```tsx
createEditorFromCatalog<AppQubixNode>({ catalogGroups });
createRendererFromCatalog<AppQubixNode>({ catalog });
```

## Core types

From `@qubix-editor/editor/validation`:

| Type | Description |
| --- | --- |
| `QubixNode` | Single block: `{ id, type, props, layout, children? }` (`layout` may be `{}`) |
| `PageConfig` | Full page: `{ version, blocks, modals, pageSettings? }` |
| `ModalConfig` | Modal overlay block tree |
| `QubixLayout` | Layout settings (padding, alignment, maxWidth) |
| `DeviceTuple<T>` | `[]` \| `[T \| null]` \| `[T \| null, T \| null]` |
| `DeviceLayout` | `"mobile"` \| `"desktop"` |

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
2. `validateConfig(input)` — safe-parse with defaults applied
3. On success, pass `result.data` to `editor.Provider` or `renderPage`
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
