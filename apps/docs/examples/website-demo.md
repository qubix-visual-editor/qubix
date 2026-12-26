---
title: Website demo walkthrough
description: Production-style Qubix integration with marketing sections as editable blocks. The live editor is embedded on qubix-editor.dev.
---

# Website demo walkthrough

The website app (`apps/website`) demonstrates a production-style integration with marketing sections as editable blocks.

## What it demonstrates

- Live editor demo embedded in the marketing site
- Tailwind + SCSS hybrid styling that follows the named `qubix` page container
- Mobile and Desktop preview from the editor widget, without an iframe
- Slot block (Tabs) with nested children
- npm registry list search adapter
- Marketing sections exported as catalog blocks
- Grouped catalog (Basic + Custom)
- Draft and published JSON stored separately in this browser

## Run locally

From the monorepo root:

```bash
yarn website
```

Select **Open editor** to download the editor. Set `VITE_DEMO_EDITABLE=false` before building to hide the launcher. The demo enables editing for everyone and only writes to local storage. In production, derive `canEdit` from the signed-in user and check permissions on the server for every write.

**Live demo:** [qubix-editor.dev](https://qubix-editor.dev)

## File map

| File | Role |
| --- | --- |
| `src/views/LandingPage.tsx` | Validates the seed and supplies storage |
| `src/features/editorDemo/websiteRuntime.ts` | Catalog and `createQubix` |
| `src/features/editorDemo/websiteEditor.ts` | Lazy search adapters |
| `src/features/editorDemo/catalog.tsx` | Website-specific catalog blocks |
| `src/features/editorDemo/demoPageConfig.ts` | Demo page JSON |
| `src/features/editorDemo/npmSearchAdapter.ts` | npm registry search adapter |
| `src/features/editorDemo/types.ts` | Typed node union |
| `src/blocks/Tabs/` | Slot block example |
| `src/sections/*.tsx` | Marketing sections as blocks |

## Editor demo

```tsx
export const qubix = createQubix<WebsiteAppQubixNode>({
  catalogGroups: websiteCatalogGroups,
  loadEditorOptions: () => import("./websiteEditor").then((m) => m.options),
});
```

The two demos share `apps/shared/DemoPage.tsx` and `pageStorage.ts`. On the website, public views read `demo_result`. Editing restores the current in-memory document or a validated `demo_draft`. Closing returns to the published page. Save a draft to keep edits across reloads. Publishing replaces the public document and clears the old draft. Invalid or unavailable storage falls back to the published document or the validated seed.

If the host module fails to load, the page stays visible and offers a retry. A cached chunk failure may require a reload. Demo file uploads use temporary object URLs. Use durable URLs from your storage service for published assets.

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
defineCatalog([
  defineBlock({
    type: "tabs",
    name: "Tabs",
    component: Tabs,
    props: tabsCatalogProps,
    slot: { titlePrefix: "Tab" },
    defaultChildren: (create) => [create("box"), create("box")],
  }),
]);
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
