# @qubix-editor/editor/catalog

Core block catalog and catalog definition primitives.

## Constants

| Export | Description |
| --- | --- |
| `coreQubixNodesCatalog` | Built-in `box`, `text`, `richText`, `image` catalog items (placeholder components) |

## Functions

| Export | Description |
| --- | --- |
| `defineBlock(definition)` | Infer component and layer name props from a field map |
| `defineCatalog(blocks)` | Combine blocks with unique types into a typed catalog |
| `InferCatalogBlock<typeof catalog>` | Derive the node union from the catalog |
| `withCatalogComponents(catalog, components, overrides?)` | Bind React components to catalog items |
| `mergeQubixNodeCatalogs(...catalogs)` | Merge catalogs (later wins on type collision) |
| `createQubixNodeFactory(catalog)` | Factory for programmatic page config |
| `createQubixNodeSchemaFromCatalog(catalog)` | Build Zod discriminated union from catalog |
| `createCatalogTemplates(catalog, definitions)` | Build `CatalogTemplate[]` for `createEditorFromCatalog({ templates })` |
| `catalogPlaceholderComponent` | No-op component for catalog-only definitions |

## withCatalogComponents

The second argument must provide a React component for every `type` in the catalog.

```tsx
import { coreQubixNodesCatalog } from "@qubix-editor/editor/catalog";
import { Box, Image, RichText, Text } from "@qubix-editor/editor/integration";
import { withCatalogComponents } from "@qubix-editor/editor/runtime";

const catalog = withCatalogComponents(coreQubixNodesCatalog, {
  box: Box,
  text: Text,
  richText: RichText,
  image: Image,
});
```

## defineBlock and defineCatalog

```tsx
import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";

export const customCatalog = defineCatalog([
  defineBlock({
    type: "docHeroSection",
    name: "Hero section",
    component: HeroSection,
    props: heroSectionCatalogProps,
    layerIcon: <Icon />,
  }),
]);
```

## createCatalogTemplates

```tsx
import { createCatalogTemplates } from "@qubix-editor/editor/catalog";

export const appTemplates = createCatalogTemplates(catalog, [
  {
    id: "hero-section",
    title: "Hero",
    kind: "section", // optional; defaults to "section"
    blocks: (create) => [
      create("docHeroSection", { props: { heading: "Welcome" } }),
    ],
  },
]);

// Pass to createEditorFromCatalog({ templates: appTemplates })
```

Each definition receives the catalog node factory so templates stay typed against your block set. Pass the result as `templates` to [`createEditorFromCatalog`](/api/editor).

## Types

| Type | Description |
| --- | --- |
| `CoreQubixNode` | Union of core block types |
| `QubixNodeCatalogItem` | Full catalog item shape |
| `CreateQubixNodeFromCatalog` | Node factory function type |
| `DefaultChildrenFactory` | Slot default children factory |
| `CatalogOverrides` | Prop overrides for `withCatalogComponents` |
| `CatalogTemplateDefinition` | Input shape for `createCatalogTemplates` |

`CatalogTemplate` (the value passed to the editor factory) is exported from [`@qubix-editor/editor/editor`](/api/editor) and re-exported from [`@qubix-editor/editor/runtime`](/api/runtime).

## Import path note

`defineBlock`, `defineCatalog`, `withCatalogComponents`, and `createCatalogTemplates` are exported from both `@qubix-editor/editor/catalog` and `@qubix-editor/editor/runtime`. Prefer `/catalog` when defining blocks.

## Guides

- [Catalog & custom blocks](/guides/catalog)
- [Editor runtime](/guides/editor-runtime)
- [Built-in components](/guides/built-in-components)
