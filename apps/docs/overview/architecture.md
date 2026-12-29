---
title: Architecture
description: How Qubix catalogs, page JSON, the React editor, and server-side Core fit together. Choose a React-only catalog or a shared catalog when JSON is also edited on the server.
---

# Architecture

The host supplies a block catalog and a JSON page config. A single `createQubix` instance renders the page and can attach an editor on demand.

You choose how to assemble that catalog. Both paths are valid. The only difference is whether the same JSON is also updated on the server.

<ArchitectureFlow />

`createQubix` prepares the catalog and validator once. Each `Page` keeps its own canvas, responsive layout and modal state in the page runtime. The canvas renders through `QubixProvider` in both modes.

The optional `Editor` loads `QubixEditorProvider`, selection, history and controls on first activation. The editor runs alongside the canvas. Opening and closing it keeps the same block elements, including local form values. See [the React examples](/guides/editor-runtime).

## Choose a catalog path

### React-only: `/runtime`

If the page is only rendered and edited in the browser, keep definitions and components together. Import `defineBlock` from `@qubix-editor/editor/runtime` and pass `component` in the same call.

```tsx
import { defineBlock, defineCatalog, createQubix } from "@qubix-editor/editor/runtime";

const catalog = defineCatalog([
  defineBlock({
    type: "hero",
    name: "Hero",
    component: Hero,
    props: heroProps,
  }),
]);

const qubix = createQubix({ catalog });
```

`qubix.Page` renders the page. `qubix.Editor` opens the visual editor.

### Server Core: split catalog and components

If Node.js also needs to insert, update or validate blocks, keep field definitions in a module with no React imports. Core reads that catalog. The browser attaches components later.

```ts
// catalog.ts
import { defineBlock, defineCatalog } from "@qubix-editor/editor/catalog";

export const catalog = defineCatalog([
  defineBlock({
    type: "hero",
    name: "Hero",
    props: heroProps,
  }),
]);
```

```ts
// server.ts
import { createEditorCore } from "@qubix-editor/editor/core";
import { catalog } from "./catalog";

const editor = createEditorCore({ catalog, config });
```

```tsx
// runtime.tsx
import { createQubix, withCatalogComponents } from "@qubix-editor/editor/runtime";
import { catalog } from "./catalog";
import { Hero } from "./Hero";

const reactCatalog = withCatalogComponents(catalog, {
  hero: Hero,
});

export const qubix = createQubix({ catalog: reactCatalog });
```

The same `qubix.Page` and `qubix.Editor` API works after `withCatalogComponents`.

Standard fields such as `field.text`, `field.select`, `field.color` and `field.list` work without extra UI. Custom React controls are optional. `withCatalogProps` is only needed when you extend an existing definition, for example by adding `variant` to Text or RichText.

See [Catalog & custom blocks](/guides/catalog) for both paths in full.

## Catalog

A data catalog item describes one block type for Core and validation. A React catalog item adds the component used on the canvas.

| Piece | Data catalog | React catalog |
| --- | --- | --- |
| `type` | Stable id, e.g. `"hero"` | Same id |
| `props` | `field.*` definitions → Zod schema + defaults | Same fields |
| `name` / description | Editor metadata stored with the definition | Same metadata |
| `component` | — | React component that renders the block |
| `layerIcon` / custom `fields` | — | Optional editor chrome and custom controls |

Assemble a React-only catalog with `defineBlock` and `defineCatalog` from `/runtime`. Assemble a shared catalog with the same helpers from `/catalog`, then call `withCatalogComponents`. Merge either kind with `mergeQubixNodeCatalogs`.

## Page config

Pages are JSON documents:

```json
{
  "version": "1.0.0",
  "blocks": [
    {
      "id": "abc123",
      "type": "text",
      "props": { "text": "Hello" },
      "layout": { "alignment": ["center"] }
    }
  ],
  "modals": {}
}
```

Each block has `id`, `type`, `props` and `layout` (which can be `{}`). It can also carry styles, attributes and child blocks. See [Page config JSON](/guides/page-config).

## Editor vocabulary

| Term | Meaning |
| --- | --- |
| **block** / `QubixNode` | A node in the page config tree (`id`, `type`, `props`, …) |
| **frame** | Editor chrome around a selected block (selection overlay). Not a separate persisted entity |
| **canvas** | The live page: `blocks`, or the block list of an open modal |

## Shared editor core

The React editor and [`createEditorCore`](/api/core) use the same commands and validation rules. Each editing session owns its document store and undo history.

| Part | Responsibility |
| --- | --- |
| React | Handles selection, panels and pointer events. Subscribes to the store through `useSyncExternalStore`. |
| Core session | Runs commands, stages edits in `batch` and commits the result. |
| Commands | Check targets and use document operations to edit blocks, insert content, move layers, and manage variables and modals. |
| Document store | Holds the current document, publishes snapshots and notifies subscribers. |
| History | Validates changes on commit, undo and redo. Groups related edits into undo steps. |

For example, a toolbar action and a call to [`useEditor().core`](/api/editor#useeditor) change the same document and share one undo stack. Calling `createEditorCore` with that document starts an independent session, even when both sessions start with identical JSON.

## Editor runtime

`createQubix` from `@qubix-editor/editor/runtime` returns:

- `Page` — renders the page. The host owns JSON and receives updates in `onChange`
- `Editor` — launcher and properties panel, loaded on first activation
- `validateConfig(input)` — safe-parse page JSON against your catalog
- `createBlock(type, options?)` — create a block with catalog defaults

The lower-level [`createEditorFromCatalog`](/api/editor) factory still returns `Provider` and `Controls` for hosts that mount the editor that way. Authors persist JSON through `onSave` / `onPublish`. File fields use `uploadFile` when the host supplies it.

## Live collaboration

Start with a page in your app. Your backend controls who can save and publish the page JSON. Enabling collaboration keeps those responsibilities in your app.

<ArchitectureFlow variant="collaboration" />

[Realtime](/guides/collaboration) syncs edits across a room. Voice sends audio from the browser to LiveKit over WebRTC. An [MCP agent](/guides/mcp) can join the room to edit the same document, even when voice is off.

## Page runtime

`createRendererFromCatalog` returns:

- `renderPage(pageConfig, options)` — renders blocks without editor chrome
- `validateConfig(input)` — same validation as the editor path

Use this on public-facing routes. `createQubix().Page` without `onChange` is the same published render.

## Import paths

| Path | Use for |
| --- | --- |
| `@qubix-editor/editor/catalog` | Data-only `defineBlock`, built-ins and `withCatalogProps` |
| `@qubix-editor/editor/core` | `createEditorCore` for headless commands |
| `@qubix-editor/editor/schema` | `field.*` builders, `InferPropsFromFieldDefinitions` |
| `@qubix-editor/editor/runtime` | React `defineBlock`, `withCatalogComponents`, `createQubix`, `createRendererFromCatalog` |
| `@qubix-editor/editor/editor` | `createEditorFromCatalog`, `useEditor`, list search adapters |
| `@qubix-editor/editor/validation` | Page config types and base schemas |
| `@qubix-editor/editor/integration` | Block components, layout helpers, context hooks |
| `@qubix-editor/locale` | Editor chrome translations (default English) |
| `@qubix-editor/locale/ru` | Registers Russian locale (side-effect import) |

The `/core`, `/catalog` and `/schema` imports run in Node.js with Zod. React and React DOM remain package peers. Load `/runtime` for React components and `/editor` for the editing UI.

## Data flow summary

React-only:

1. Define blocks with `/runtime` `defineBlock`, including `component`
2. `createQubix` → `Page` and optional `Editor`
3. Persist JSON, then publish the same catalog

Split for server Core:

1. Define blocks in `catalog.ts` with `/catalog` `defineBlock`
2. Server jobs load JSON, run `createEditorCore`, and write it back
3. `runtime.tsx` attaches components with `withCatalogComponents` and calls `createQubix`
4. Author edits on the site → editor writes JSON through `onChange`
5. Publish → validate + `Page` or `renderPage` with the React catalog

## Related

- [Catalog & custom blocks](/guides/catalog) — define block types
- [Editor runtime](/guides/editor-runtime) — embed the on-page editor
- [Page runtime](/guides/page-runtime) — render published pages
- [Server-side automation](/guides/server-automation) — update page JSON on the server
- [Locales](/guides/locales) — translate editor chrome
- [@qubix-editor/editor/core](/api/core) — headless commands
- [@qubix-editor/editor/editor](/api/editor) — editor factory API
- [@qubix-editor/locale](/api/locale) — locale API
