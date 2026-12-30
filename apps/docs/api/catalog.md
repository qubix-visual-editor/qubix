# @qubix-editor/editor/catalog

Data-only block catalog for Node.js and the browser. Definitions here have no React components. Attach components with [`withCatalogComponents`](/api/runtime) when you render or edit in the browser. For a React-only catalog that includes `component` on `defineBlock`, use [`/runtime`](/api/runtime).

## Constants

| Export | Description |
| --- | --- |
| `coreQubixNodesCatalog` | Built-in `box`, `text`, `richText`, `image` data catalog items |

## Functions

| Export | Description |
| --- | --- |
| `defineBlock(definition)` | Build a data-only block from a field map |
| `defineCatalog(blocks)` | Combine blocks with unique types into a typed catalog |
| `InferCatalogBlock<typeof catalog>` | Derive the node union from the catalog |
| `withCatalogProps(catalog, changes, options?)` | Merge fields by name and rebuild the schema, defaults and factory. Optional; use it only to extend an existing definition |
| `mergeQubixNodeCatalogs(...catalogs)` | Merge catalogs (later wins on type collision) |
| `createQubixNodeFactory(catalog)` | Factory for programmatic page config |
| `createQubixNodeSchemaFromCatalog(catalog)` | Build Zod discriminated union from catalog |
| `createCatalogTemplates(catalog, definitions)` | Build `CatalogTemplate[]` for `createQubix({ templates })` |
| `createPageConfigValidatorFromCatalog({ catalog })` | Validate page JSON against the catalog |
| `serializeCatalog(catalog, templates?)` | Snapshot names, portable field rules, `ai` notes, section templates and the device-tuple contract as JSON |
| `deserializeCatalog(meta)` | Rebuild a data catalog from a `serializeCatalog` snapshot |

## Bind components with /runtime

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

```ts
import { defineBlock, defineCatalog } from "@qubix-editor/editor/catalog";
import { field } from "@qubix-editor/editor/schema";

export const customCatalog = defineCatalog([
  defineBlock({
    type: "docHeroSection",
    name: "Hero section",
    props: { heading: field.text({ label: "Heading", default: "Welcome" }) },
  }),
]);
```

Pass this catalog to `createEditorCore` on the server. In the browser, attach components with `withCatalogComponents`. See [the two catalog paths](/guides/catalog).

## createCatalogTemplates

```tsx
import { createCatalogTemplates } from "@qubix-editor/editor/catalog";

export const appTemplates = createCatalogTemplates(customCatalog, [
  {
    id: "hero-section",
    title: "Hero",
    kind: "section", // optional; defaults to "section"
    blocks: (create) => [
      create("docHeroSection", { props: { heading: "Welcome" } }),
    ],
  },
]);

// Pass to createQubix({ templates: appTemplates })
```

Each definition receives the catalog node factory so templates stay typed against your block set. Pass the result as `templates` to [`createQubix`](/api/runtime#createqubix).

## Types

| Type | Description |
| --- | --- |
| `CoreQubixNode` | Union of core block types |
| `CatalogItem` | Data catalog item |
| `CreateQubixNodeFromCatalog` | Node factory function type |
| `DefaultChildrenFactory` | Slot default children factory |
| `DocumentCatalogItem` | Minimal core input |
| `CatalogTemplateDefinition` | Input shape for `createCatalogTemplates` |
| `BlockAI` | Optional agent guidance on `defineBlock` |
| `PortableCatalog` | JSON snapshot returned by `serializeCatalog` |

`CatalogTemplate` (the value passed to the editor factory) is exported from [`@qubix-editor/editor/editor`](/api/editor) and re-exported from [`@qubix-editor/editor/runtime`](/api/runtime).

`defineBlock` accepts optional `ai` notes for an agent. See [Edit through MCP](/guides/mcp).

## Guides

- [Catalog & custom blocks](/guides/catalog)
- [Editor runtime](/guides/editor-runtime)
- [Built-in components](/guides/built-in-components)
