# @qubix-editor/cli

Command-line tools for [Qubix](https://github.com/dmitryshelomanov/qubix-editor) projects. Scaffolds custom editor blocks that work with `@qubix-editor/editor`.

This package is separate from `@qubix-editor/editor`. Install the editor in your app for runtime; use the CLI only at dev time to generate block files.

## Requirements

- Node.js 18+
- `@qubix-editor/editor` in the project where generated blocks will live

## Installation

You do not need to add `@qubix-editor/cli` to `package.json`. Run it once with `npx` or `yarn dlx`:

```bash
npx @qubix-editor/cli create block
```

To pin a version locally:

```bash
yarn add -D @qubix-editor/cli
```

## Usage

### Interactive

```bash
npx @qubix-editor/cli create block
```

Prompts:

1. Block name (PascalCase), e.g. `FeatureGridSection`
2. Node type id, e.g. `docFeatureGridSection` (default: `doc` + block name)
3. Style: `scss` (default), `css`, or `tailwind`
4. Output directory (default: `./src/blocks`)
5. Fields — start with default `heading` + `description`, or define your own `text` / `textarea` fields

### With arguments

```bash
npx @qubix-editor/cli create block FeatureGridSection \
  --style scss \
  --output ./src/blocks \
  --node-type docFeatureGridSection
```

When the block name is passed on the command line, default fields (`heading`, `description`) are used without prompts.

### Options

| Flag | Description |
|------|-------------|
| `-s, --style <style>` | `scss`, `css`, or `tailwind` (default: `scss`) |
| `-o, --output <dir>` | Output directory (default: `./src/blocks`) |
| `--node-type <type>` | Catalog node type, e.g. `docFeatureGridSection` |
| `--dry-run` | Print generated files without writing |
| `-f, --force` | Overwrite an existing block directory |

## Generated output

The CLI scaffolds a **minimal leaf section** with `text` / `textarea` fields only. Add richer field types (`list`, `select`, `url`, …) or container patterns manually — see the editor field schema docs and the sandbox custom blocks.

For a block named `MySection`:

```
src/blocks/MySection/
  MySection.tsx           # React component with data-editable-text
  MySection.config.ts     # field.* schema + InferPropsFromFieldDefinitions type
  MySection.module.scss   # or .module.css; omitted for tailwind
```

### Style variants

| Style | Style file | Notes |
|-------|------------|-------|
| `scss` | `*.module.scss` | Qubix layout mixins + `@include qubix-desktop` for desktop overrides |
| `css` | `*.module.css` | Plain CSS with `@container qubix (min-width: 1025px)` matching the Qubix desktop breakpoint |
| `tailwind` | none | `lg:` utilities and `responsiveClass()` driven by `useDevice()` |

Generated components import from `@qubix-editor/editor/schema` and `@qubix-editor/editor/integration`. They also use `clsx` — add it to your project if it is not already available.

### Responsive / device patterns

Generated blocks demonstrate how Qubix handles mobile vs desktop:

**SCSS / CSS** — breakpoints in stylesheets (desktop: 1025px). No `useDevice()` in the component unless you add responsive props.

**SCSS** — container queries via Qubix mixins:

```scss
@use "@qubix-editor/editor/integration/qubix-responsive.scss" as *;

.container {
  padding: 3rem 1.5rem 4rem;

  @include qubix-desktop {
    padding: 4rem 2rem 5rem;
  }
}
```

**CSS** — equivalent media query:

```css
@container qubix (min-width: 1025px) {
  .container {
    padding: 4rem 2rem 5rem;
  }
}
```

**Tailwind** — two complementary approaches in the generated component:

1. **Utility breakpoints** — `lg:` prefix aligns with the Qubix desktop breakpoint (~1024px):

```tsx
<h2 className="text-2xl lg:text-3xl">...</h2>
```

2. **JS-driven classes** — `useDevice()` + `responsiveClass()` (and `data-layout-mode` on the root for debugging):

```tsx
const mode = useDevice();

<div
  className={responsiveClass(mode, {
    base: "mx-auto flex w-full max-w-5xl flex-col gap-4",
    mobile: "px-6 py-12",
    desktop: "px-8 py-16",
  })}
/>
```

For responsive **props** (different values per device in the schema), use tuple defaults with `getValueForMode()` — see `PrimaryButton` in the sandbox for a `field.select` example.

## Register the block

The CLI prints a catalog snippet after generation. Wire the block into your app manually:

```tsx
import { defineBlock, defineCatalog } from "@qubix-editor/editor/catalog";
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

## Development (monorepo)

```bash
yarn workspace @qubix-editor/cli build
yarn workspace @qubix-editor/cli test:code
yarn qubix create block TestBlock --dry-run
```

## License

[Elastic License 2.0 (ELv2)](./LICENSE) © [Dmitry Shelomanov](mailto:dmitryshelomanov@mail.ru)
