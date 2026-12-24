# Sandbox walkthrough

The sandbox app (`apps/sandbox`) is the minimal reference integration for `@qubix-editor/editor`.

## What it demonstrates

- Vite + React + SCSS custom blocks
- Core catalog wired with `withCatalogComponents`
- Custom section blocks via `defineQubixNodes`
- Grouped catalog sidebar (Basic + Custom)
- Demo page config built with `createQubixNodeFactory`
- Text catalog prop override (extended Text variant field)
- Responsive SCSS with `qubix-desktop` mixins
- Russian editor chrome via `@qubix-editor/locale` (`setLocale("ru")`)

## Run locally

From the monorepo root:

```bash
yarn sandbox
```

## File map

| File | Role |
| --- | --- |
| `src/main.tsx` | Entry — imports `@qubix-editor/editor/editor.css` |
| `src/App.tsx` | Locale setup + mounts editor with catalog groups |
| `src/features/customBlocks/index.ts` | Assembles catalog groups + typed union |
| `src/features/customBlocks/customBlocks.catalog.tsx` | Custom block definitions |
| `src/features/customBlocks/demoPageConfig.ts` | Seed page JSON |
| `src/features/customBlocks/blocks/*/` | Individual block components + configs |
| `src/features/customBlocks/textCatalogOverride.ts` | Extended Text props |

## Integration flow

```tsx
// App.tsx — simplified
import { createEditorFromCatalog } from "@qubix-editor/editor/editor";
import { setLocale } from "@qubix-editor/locale";
import "@qubix-editor/locale/ru";
import { appQubixNodesCatalogGroups, demoPageConfig } from "./features/customBlocks";

setLocale("ru");

const { renderEditor, validateConfig } = createEditorFromCatalog({
  catalogGroups: appQubixNodesCatalogGroups,
  providerData: { products: {} },
});

const result = validateConfig(demoPageConfig);
const editor = result.success
  ? renderEditor({
      persistence: {
        getConfig: async () => result.data,
        uploadFile: async (f) => URL.createObjectURL(f),
      },
    })
  : null;
```

## Catalog assembly

```tsx
// index.ts — simplified
const basicCatalog = withCatalogComponents(coreQubixNodesCatalog, {
  box: Box, text: Text, richText: RichText, image: Image,
}, {
  text: { props: appTextCatalogProps },
  richText: { props: appRichTextCatalogProps },
});

export const appQubixNodesCatalogGroups = [
  { title: "Basic", catalog: basicCatalog },
  { title: "Custom", catalog: customQubixNodesCatalog },
];
```

Typography variants (`heading` / `body` / `caption`) come from [`textCatalogOverride.ts`](https://github.com/dmitryshelomanov/qubix-editor/blob/master/apps/sandbox/src/features/customBlocks/textCatalogOverride.ts). Canvas + sidebar preview share one CSS block in [`App.css`](https://github.com/dmitryshelomanov/qubix-editor/blob/master/apps/sandbox/src/App.css) (`.app-type-*`, `p[data-text]`, `[data-rich-text]`, `.ProseMirror`). Details: [Built-in components — Style](/guides/built-in-components#style).

## Custom blocks to study

| Block | Highlights |
| --- | --- |
| `HeroSection` | Lists, nav items, inline editing, image field |
| `FeatureGridSection` | Responsive grid (`qubix-desktop`) |
| `SplitFeatureSection` | Two-column layout with RTL reverse |
| `PricingSection` | Pricing cards grid |
| `PrimaryButton` | Responsive `field.select` with device tuples |

## Next steps

- [Getting Started](/overview/getting-started) — reproduce this setup in your app
- [Locales](/guides/locales) — switch editor language
- [Catalog & custom blocks](/guides/catalog) — define blocks
- [Recipes](/examples/recipes) — focused patterns from sandbox blocks
