---
title: Website demo walkthrough
description: Production-style Qubix integration with marketing sections as editable blocks. Try the live editor demo at qubix-editor.dev/demo.
---

# Website demo walkthrough

The website app (`apps/website`) demonstrates a production-style integration with marketing sections as editable blocks.

## What it demonstrates

- Live editor demo embedded in the marketing site
- Tailwind + SCSS hybrid styling
- Slot block (Tabs) with nested children
- npm registry list search adapter
- Marketing sections exported as catalog blocks
- Grouped catalog (Basic + Custom)
- Russian editor chrome via `@qubix-editor/locale`

## Run locally

From the monorepo root:

```bash
yarn website
```

The editor demo is at the `/demo` route (see `src/views/EditorDemo.tsx`).

**Live demo:** [qubix-editor.dev/demo](https://qubix-editor.dev/demo)

## File map

| File | Role |
| --- | --- |
| `src/views/EditorDemo.tsx` | Live editor mount |
| `src/features/editorDemo/catalog.tsx` | Website-specific catalog blocks |
| `src/features/editorDemo/demoPageConfig.ts` | Demo page JSON |
| `src/features/editorDemo/npmSearchAdapter.ts` | npm registry search adapter |
| `src/features/editorDemo/types.ts` | Typed node union |
| `src/blocks/Tabs/` | Slot block example |
| `src/sections/*.tsx` | Marketing sections as blocks |

## Editor demo

```tsx
// EditorDemo.tsx — simplified
import { createEditorFromCatalog } from "@qubix-editor/editor/editor";
import { withCatalogComponents } from "@qubix-editor/editor/runtime";

const { renderEditor, validateConfig } = createEditorFromCatalog({
  catalogGroups: websiteCatalogGroups,
  listSearchAdapters: [npmSearchAdapter],
});

const result = validateConfig(websiteDemoPageConfig);
```

## Catalog groups

```tsx
const websiteCatalogGroups = [
  { title: "Basic", catalog: basicCatalog },
  { title: "Custom", catalog: websiteQubixNodesCatalog },
];
```

Basic catalog includes core blocks (Box, Text, RichText, Image) + Tabs slot block. Custom catalog includes marketing section blocks (Hero, Features, CTA, etc.).

## npm search adapter

The Integrations section demo uses a list field with external npm registry search:

```tsx
listSearchAdapters: [npmSearchAdapter],
```

See [List search adapters](/guides/list-search-adapters) and `npmSearchAdapter.ts`.

## Tabs slot block

```tsx
// blocks/Tabs/catalog.tsx
defineQubixNodes({
  tabs: {
    name: "Tabs",
    component: Tabs,
    props: tabsCatalogProps,
    slot: { titlePrefix: "Tab" },
    defaultChildren: (create) => [create("box"), create("box")],
  },
});
```

See [Slots & composition](/guides/slots).

## Marketing sections as blocks

Each section in `src/sections/` exports:

- A React component (e.g. `HeroSection`)
- Catalog props (e.g. `heroSectionCatalogProps`)
- Registered in `features/editorDemo/catalog.tsx`

This pattern lets the marketing site itself be edited in the Qubix editor.

## Next steps

- [Editor runtime](/guides/editor-runtime) — embedding options
- [Locales](/guides/locales) — switch editor language
- [Recipes](/examples/recipes) — npm search and Tabs patterns
- [Sandbox walkthrough](/examples/sandbox) — simpler starting point
