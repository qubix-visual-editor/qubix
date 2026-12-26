# Sandbox walkthrough

The sandbox app (`apps/sandbox`) is the minimal reference integration for `@qubix-editor/editor`.

## What it demonstrates

- Vite + React + SCSS custom blocks
- Core catalog wired with `withCatalogComponents`
- Custom section blocks via `defineBlock`, `defineCatalog`
- Grouped catalog (Basic + Custom)
- Demo page config built with `createQubixNodeFactory`
- Modal overlay opened from a `modal://` link, hosted with `renderModal`
- On-page editor that writes JSON owned by the host
- Image upload through `uploadFile`
- Russian editor chrome via `@qubix-editor/locale` (`setLocale("ru")`)

## Run locally

From the monorepo root:

```bash
yarn sandbox
```

## File map

| File | Role |
| --- | --- |
| `src/main.tsx` | Entry |
| `src/App.tsx` | Locale, public renderer and on-demand editor loader |
| `src/editorOptions.ts` | Templates loaded on activation |
| `src/SandboxModalHost.tsx` | Example `renderModal` dialog |
| `src/features/customBlocks/index.ts` | Assembles catalog groups + typed union |
| `src/features/customBlocks/customBlocks.catalog.tsx` | Custom block definitions |
| `src/features/customBlocks/demoPageConfig.ts` | Seed page JSON |
| `src/features/customBlocks/blocks/*/` | Individual block components + configs |
| `src/features/customBlocks/textCatalogOverride.ts` | Extended Text props |

## Integration flow

`App.tsx` calls `createQubix` with the grouped catalog, action names, `SandboxModalHost` and a lazy options loader. Select **Открыть редактор** to open the editor. The shared `DemoPage` owns the published JSON, restores a validated local draft and passes callbacks to `qubix.Editor`. Publishing updates this browser only. The demo uses temporary object URLs for uploads. Return durable URLs in production.

## Catalog assembly

```tsx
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

Typography variants (`heading` / `body` / `caption`) come from [`textCatalogOverride.ts`](https://github.com/dmitryshelomanov/qubix-editor/blob/master/apps/sandbox/src/features/customBlocks/textCatalogOverride.ts). Details: [Built-in components — Style](/guides/built-in-components#style).

## Custom blocks to study

| Block | Highlights |
| --- | --- |
| `HeroSection` | Lists, nav items, inline editing, image field, `modal://quote-modal` CTA |
| `FeatureGridSection` | Responsive grid (`qubix-desktop`) |
| `SplitFeatureSection` | Two-column layout with RTL reverse |
| `PricingSection` | Pricing cards grid |
| `PrimaryButton` | Responsive `field.select` with device tuples |

## Next steps

- [Getting Started](/overview/getting-started) — reproduce this setup in your app
- [Locales](/guides/locales) — switch editor language
- [Catalog & custom blocks](/guides/catalog) — define blocks
- [Recipes](/examples/recipes) — focused patterns from sandbox blocks
