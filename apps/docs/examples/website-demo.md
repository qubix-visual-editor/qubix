---
title: Website demo walkthrough
description: Production-style Qubix integration with marketing sections as editable blocks. The live editor is embedded on qubix-editor.dev.
---

# Website demo walkthrough

The website app (`apps/website`) demonstrates a production-style integration with marketing sections as editable blocks.

## Framework demos

<!--@include: @/snippets/framework-demos.md-->

Run `yarn workspace website dev:demo` from the repository root to start the site and a temporary collaboration server. Open [React](http://127.0.0.1:5175/react/), [Vue](http://127.0.0.1:5175/vue/), [Svelte](http://127.0.0.1:5175/svelte/) or [Angular](http://127.0.0.1:5175/angular/). The landing page uses a separate room.

## What the landing page demonstrates

- Live editor demo embedded in the marketing site
- Tailwind + SCSS hybrid styling that follows the named `qubix` page container
- Mobile and Desktop preview from the editor widget, without an iframe
- Slot block (Tabs) with nested children
- npm registry list search adapter
- Marketing sections exported as catalog blocks
- Grouped catalog (Basic, Custom and shadcn groups)
- Temporary edits held in React state for one session
- Feature videos for inline editing, drag and drop, grouping, styling, collaboration and MCP

## Run the landing page locally

From the monorepo root:

```bash
yarn website
```

Select **Start for free**, dismiss the tour and open the editor. Closing the editor restores the original page. To hide the launcher, set `VITE_DEMO_EDITABLE=false` before building. In production, derive `canEdit` from the signed-in user and check permissions on the server for every write.

**Live demo:** [qubix-editor.dev](https://qubix-editor.dev)

## File map

| File | Role |
| --- | --- |
| `src/views/LandingPage.tsx` | Validates the seed and mounts the editor |
| `src/features/editorDemo/useDemoSession.ts` | Tour, temporary edits and upload cleanup |
| `src/features/editorDemo/landingCatalog.tsx` | Editable landing sections |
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

The website starts each editing session from `websiteDemoPageConfig`. Closing the editor discards the in-memory draft, releases temporary upload URLs and resets undo history. For an example that persists drafts and published JSON in browser storage, see the [sandbox](/examples/sandbox).

## Catalog groups

```tsx
const websiteCatalogGroups = [
  { title: "Basic", catalog: basicCatalog },
  { title: "Custom", catalog: websiteQubixNodesCatalog },
  ...shadcnCatalogGroups,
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

The [landing page](https://qubix-editor.dev/) uses blocks from `landingCatalog.tsx`. For example, `landingIntro` connects `IntroSection` to `introFields`. The seed in `demoPageConfig.ts` creates one `landingFeature` per video, including the MCP demo. The same catalog renders the initial page and the editable version.

## Next steps

- [Editor runtime](/guides/editor-runtime) — embedding options
- [Locales](/guides/locales) — switch editor language
- [Recipes](/examples/recipes) — npm search and Tabs patterns
- [Sandbox walkthrough](/examples/sandbox) — simpler starting point
