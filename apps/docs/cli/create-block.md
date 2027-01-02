# qubix create block

Generate a custom React, Vue, Angular or Svelte block in an existing app. The CLI reads the nearest `package.json`. It selects Vue, Angular or Svelte when only that framework is detected. Mixed and unknown projects default to React. Use `--framework` to choose explicitly.

::: code-group

```bash [React]
npx @qubix-editor/cli create block Hero --framework react --style css
```

```bash [Vue]
npx @qubix-editor/cli create block Hero --framework vue --style css
```

```bash [Svelte]
npx @qubix-editor/cli create block Hero --framework svelte --style css
```

```bash [Angular]
npx @qubix-editor/cli create block Hero --framework angular --style css
```

:::

Each command creates `Hero.config.ts`, a native component and a stylesheet. The CLI prints the matching `defineBlock` registration snippet. Register the component in the catalog you pass to `createQubix`.

| Target | Component | Root bindings | Runtime package |
| --- | --- | --- | --- |
| React | `Hero.tsx` | `getQubixRootProps` | `@qubix-editor/editor` |
| Vue | `Hero.vue` | `v-bind="props.rootProps"` | `@qubix-editor/vue` |
| Svelte | `Hero.svelte` | `{...props.rootProps}` | `@qubix-editor/svelte` |
| Angular | `Hero.component.ts` | `[qubixRoot]="rootProps()"` | `@qubix-editor/angular` |

Svelte uses CSS modules. Vue and Angular scope `Hero.css` or `Hero.scss` to the component. Tailwind skips the stylesheet. The editor supplies root props for selection and layout.

## Requirements

- Node.js 18+
- The corresponding runtime package in your app

## Installation

Run with `npx` — no need to add to `package.json`:

```bash
npx @qubix-editor/cli create block
```

To pin a version locally:

::: code-group

```bash [npm]
npm install -D @qubix-editor/cli
```

```bash [pnpm]
pnpm add -D @qubix-editor/cli
```

```bash [yarn]
yarn add -D @qubix-editor/cli
```

:::

## Interactive

```bash
npx @qubix-editor/cli create block
```

Prompts:

1. Block name (PascalCase), e.g. `FeatureGridSection`
2. Node type id, e.g. `docFeatureGridSection` (default: `doc` + block name)
3. Style: `scss` (default), `css`, or `tailwind`
4. Output directory (default: `./src/blocks`)
5. Fields — start with default `heading` + `description`, or define custom `text` / `textarea` fields

## With arguments

```bash
npx @qubix-editor/cli create block FeatureGridSection \
  --style scss \
  --output ./src/blocks \
  --node-type docFeatureGridSection
```

When the block name is passed on the command line, default fields (`heading`, `description`) are used without prompts.

## Options

| Flag | Description |
| --- | --- |
| `--framework <name>` | `react`, `vue`, `angular` or `svelte` |
| `-s, --style <style>` | `scss`, `css`, or `tailwind` (default: `scss`) |
| `-o, --output <dir>` | Output directory (default: `./src/blocks`) |
| `--node-type <type>` | Catalog node type, e.g. `docFeatureGridSection` |
| `--dry-run` | Print generated files without writing |
| `-f, --force` | Overwrite an existing block directory |

## React output

For a block named `MySection`:

```
src/blocks/MySection/
  MySection.tsx           # React component with data-editable-text
  MySection.config.ts     # field.* schema + InferPropsFromFieldDefinitions type
  MySection.module.scss   # or .module.css; omitted for tailwind
```

### Style variants

| Style | Style file | Notes |
| --- | --- | --- |
| `scss` | `*.module.scss` | Qubix layout mixins + `@include qubix-desktop` |
| `css` | `*.module.css` | Plain CSS with `@container qubix (min-width: 1025px)` |
| `tailwind` | none | `lg:` utilities and `responsiveClass()` via `useDevice()` |

Generated components import from `@qubix-editor/editor/schema` and `@qubix-editor/editor/integration`. They use `clsx` — add it to your project if not already available.

The CLI scaffolds a **minimal leaf section** with `text` and `textarea` fields only. It is a starter, not a full catalog authoring tool — add other field types (`list`, `select`, `url` with an image filter, etc.) and richer patterns manually in the generated `*.config.ts`. See [Field schema](/guides/field-schema) and [Catalog & custom blocks](/guides/catalog).

## Register the React block

The CLI prints a catalog snippet after generation. Wire the block into your app.

If the page is only rendered in React, keep `component` on `/runtime` `defineBlock`:

```tsx
import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";
import { MySection } from "./src/blocks/MySection/MySection";
import { mySectionCatalogProps } from "./src/blocks/MySection/MySection.config";

const mySectionBlock = defineBlock({
  type: "docMySection",
  name: "My section",
  description: "My section custom block",
  layerIcon: (
    <span aria-hidden style={{ fontSize: "0.65rem", fontWeight: 700 }}>
      MYS
    </span>
  ),
  getLayerName: () => "My section",
  component: MySection,
  props: mySectionCatalogProps,
  createQubixNode: () => ({ layout: { alignment: ["center"] } }),
});

export const catalog = defineCatalog([mySectionBlock]);
```

If the same JSON is also updated on the server, define the block without `component` in `/catalog`, then attach `MySection` with `withCatalogComponents`:

```ts
// catalog.ts
import { defineBlock, defineCatalog } from "@qubix-editor/editor/catalog";
import { mySectionCatalogProps } from "./src/blocks/MySection/MySection.config";

export const catalog = defineCatalog([
  defineBlock({
    type: "docMySection",
    name: "My section",
    description: "My section custom block",
    props: mySectionCatalogProps,
  }),
]);
```

```tsx
// runtime.tsx
import { createQubix, withCatalogComponents } from "@qubix-editor/editor/runtime";
import { catalog } from "./catalog";
import { MySection } from "./src/blocks/MySection/MySection";

const reactCatalog = withCatalogComponents(catalog, { docMySection: MySection });

export const qubix = createQubix({ catalog: reactCatalog });
```

See [Catalog & custom blocks](/guides/catalog).

## Related

- [Field schema](/guides/field-schema)
- [Responsive styling](/guides/responsive-styling)
- [Inline text editing](/guides/inline-editing)
