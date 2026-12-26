# Catalog & custom blocks

The catalog is the central integration point. Each entry maps a block **type** to a React **component**, **prop schema**, and **editor metadata**.

## Core catalog

`@qubix-editor/editor/catalog` ships built-in block definitions for `box`, `text`, `richText`, and `image`. They use placeholder components until you bind real implementations:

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

Override core block props (e.g. extend Text / RichText with a variant field):

```tsx
const catalog = withCatalogComponents(
  coreQubixNodesCatalog,
  { box: Box, text: Text, richText: RichText, image: Image },
  {
    text: { props: appTextCatalogProps },
    richText: { props: appRichTextCatalogProps },
  },
);
```

## Custom blocks with defineBlock and defineCatalog

Define custom blocks from field maps:

```tsx
import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";
import { LayoutPanelLeft } from "lucide-react";

import { HeroSection } from "./blocks/HeroSection/HeroSection";
import { heroSectionCatalogProps } from "./blocks/HeroSection/HeroSection.config";

export const customQubixNodesCatalog = defineCatalog([
  defineBlock({
    type: "docHeroSection",
    name: "Hero section",
    description: "Landing page hero with nav and CTA",
    layerIcon: <LayoutPanelLeft aria-hidden strokeWidth={2} />,
    component: HeroSection,
    props: heroSectionCatalogProps,
    createQubixNode: () => ({ layout: { alignment: ["center"] } }),
  }),
]);
```

`defineBlock` automatically:

- Builds Zod schemas from `field.*` definitions
- Sets default props from field defaults
- Registers the block in the editor sidebar

## Catalog groups

Organize the block picker into sections:

```tsx
import type { QubixCatalogGroup } from "@qubix-editor/editor/runtime";

export const catalogGroups: QubixCatalogGroup<AppQubixNode>[] = [
  { title: "Basic", catalog: basicCatalog },
  { title: "Custom", catalog: customQubixNodesCatalog },
];
```

Pass `catalogGroups` to `createEditorFromCatalog({ catalogGroups })`.

## Merge catalogs

Combine multiple catalogs (later entries win on type collision):

```tsx
import { mergeQubixNodeCatalogs } from "@qubix-editor/editor/runtime";

const fullCatalog = mergeQubixNodeCatalogs(basicCatalog, customQubixNodesCatalog);
```

## Typed node union

Derive the node union from your catalog. Adding a block updates the union automatically.

```tsx
import type { CoreQubixNode, InferCatalogBlock } from "@qubix-editor/editor/catalog";
import type { customQubixNodesCatalog } from "./catalog";

export type AppQubixNode = CoreQubixNode | InferCatalogBlock<typeof customQubixNodesCatalog>;
```

Pass it to factories:

```tsx
createEditorFromCatalog<AppQubixNode>({ catalogGroups });
createRendererFromCatalog<AppQubixNode>({ catalog: fullCatalog });
```

## Block component pattern

Custom block components receive typed props and layout:

```tsx
import { getQubixRootProps } from "@qubix-editor/editor/integration";
import type { HeroSectionProps } from "./HeroSection.config";
import styles from "./HeroSection.module.scss";

type Props = HeroSectionProps & { layout?: Layout; id: string };

export function HeroSection({ heading, description, layout }: Props) {
  const rootProps = getQubixRootProps(layout, { type: "docHeroSection" });

  return (
    <div {...rootProps} className={styles.root}>
      <h1 data-editable-text="heading">{heading}</h1>
      <p data-editable-text="description">{description}</p>
    </div>
  );
}
```

For canvas insertion, mark the parent and each child. See [migration examples](/guides/slots#explicit-canvas-drop).

```tsx
import {
  getQubixDropParentProps,
  getQubixRootProps,
  RenderBlockChildren,
} from "@qubix-editor/editor/integration";

return (
  <div {...getQubixRootProps(layout, { type: "section" })}>
    <div {...getQubixDropParentProps("column")}>
      <RenderBlockChildren children={children} dropCells />
    </div>
  </div>
);
```

## Scaffold with CLI

Generate block boilerplate:

```bash
npx @qubix-editor/cli create block HeroSection --style scss
```

See [qubix create block](/cli/create-block).

## Templates for the insert menu

Build insert-menu presets with `createCatalogTemplates`, then pass them to `createEditorFromCatalog({ templates })`:

```tsx
import { createCatalogTemplates } from "@qubix-editor/editor/catalog";

export const appTemplates = createCatalogTemplates(catalog, [
  {
    id: "hero-section",
    title: "Hero",
    blocks: (create) => [create("docHeroSection", { props: { heading: "Welcome" } })],
  },
]);
```

See [Editor runtime](/guides/editor-runtime) and [`createCatalogTemplates` API](/api/catalog#createcatalogtemplates).

## Layer names in the editor

Override the block name shown in the layers panel:

```tsx
defineCatalog([
  defineBlock({
    type: "docHeroSection",
    component: HeroSection,
    props: heroSectionCatalogProps,
    name: "Hero Section",
    getLayerName: (block) => block.props.heading || block.layerTitle || "Hero Section",
  }),
]);
```

Useful when blocks have meaningful content (headings, labels) that should appear in the tree instead of the static catalog name.

## Related

- [Field schema](/guides/field-schema) — define block props
- [Built-in components](/guides/built-in-components) — Box, Text, RichText, Image
- [Slots & composition](/guides/slots) — nested block containers
- [Editor runtime](/guides/editor-runtime) — pass `templates` and mount the editor
- [@qubix-editor/editor/catalog](/api/catalog) — catalog primitives and `createCatalogTemplates`
