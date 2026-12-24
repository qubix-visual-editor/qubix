---
title: Architecture
description: How Qubix separates catalog definitions, page config JSON, and two runtimes — the editor for authoring and the page runtime for published pages.
---

# Architecture

Qubix separates **block definitions** (catalog), **page data** (JSON config), and **two runtimes** (editor vs published page).

<ArchitectureFlow />

## Catalog

A catalog item describes one block type:

| Piece | Role |
| --- | --- |
| `type` | Stable id, e.g. `"docHeroSection"` |
| `component` | React component that renders the block |
| `props` | `field.*` definitions → Zod schema + sidebar UI |
| `editor` | Name, description, layer icon for the block picker |

Catalog items are assembled with `defineQubixNodes`, `withCatalogComponents`, or `mergeQubixNodeCatalogs`. See [Catalog & custom blocks](/guides/catalog).

## Page config

Pages are JSON documents:

```json
{
  "version": "1.0.0",
  "blocks": [
    {
      "id": "abc123",
      "type": "text",
      "props": { "content": "Hello" },
      "layout": { "alignment": ["center"] }
    }
  ],
  "modals": {}
}
```

Each block has `id`, `type`, `props`, `layout` (may be `{}`), and optional `children` (for slots). See [Page config JSON](/guides/page-config).

## Editor vocabulary

| Term | Meaning |
| --- | --- |
| **block** / `QubixNode` | A node in the page config tree (`id`, `type`, `props`, …) |
| **frame** | Editor chrome around a selected block (selection overlay, `frame*` events). Not a separate persisted entity |
| **canvas** | The active editing surface: page `blocks`, or the block list of the open modal |

In [Responsive styling](/guides/responsive-styling), **frame width** means the preview canvas width (375 / 1200, …), not “frame” as selection chrome.

## Editor runtime

`createEditorFromCatalog` returns:

- `renderEditor({ persistence, ... })` — mounts the full editor UI (loads config via `persistence.getConfig`)
- `validateConfig(input)` — safe-parse page JSON against your catalog

The editor manages block tree state, device preview, characteristics sidebar, and inline text editing. Authors persist JSON through `EditorPersistence` (`onSaveDraft` / `onPublish`).

## Page runtime

`createRendererFromCatalog` returns:

- `renderPage(pageConfig, options)` — renders blocks without editor chrome
- `validateConfig(input)` — same validation as the editor path

Use this on public-facing routes. Wrap output in `QubixProvider` context automatically.

## Import paths

| Path | Use for |
| --- | --- |
| `@qubix-editor/editor/catalog` | Core catalog, `defineQubixNodes`, `withCatalogComponents` |
| `@qubix-editor/editor/editor` | `createEditorFromCatalog`, list search adapters |
| `@qubix-editor/editor/runtime` | `createRendererFromCatalog`, re-exports catalog helpers |
| `@qubix-editor/editor/schema` | `field.*` builders, `InferPropsFromFieldDefinitions` |
| `@qubix-editor/editor/validation` | Page config types and base schemas |
| `@qubix-editor/editor/integration` | Block components, layout helpers, context hooks |
| `@qubix-editor/editor/editor.css` | Editor chrome styles (editor pages only) |
| `@qubix-editor/locale` | Editor chrome translations (default English) |
| `@qubix-editor/locale/ru` | Registers Russian locale (side-effect import) |

`@qubix-editor/editor/runtime` re-exports everything from `@qubix-editor/editor/catalog`. Prefer `catalog` when defining blocks and `runtime` when rendering published pages.

## Styling zones

```
Host page
└── [data-qubix-editor]          ← editor root
      ├── Editor chrome          ← @qubix-editor/editor/editor.css
      └── [data-preview-area]
            └── [data-qubix-root]  ← each block root
                  └── host markup  ← your catalog CSS
```

Editor chrome is isolated via SCSS modules. Block styling is owned by your host app. See [Editor styles](/guides/editor-styles).

## Data flow summary

1. Define catalog → generates schemas and editor metadata
2. Author edits in editor → produces/updates page config JSON
3. Persist JSON → your storage (API, CMS, file)
4. Publish → validate + `renderPage` with the same catalog

## Related

- [Catalog & custom blocks](/guides/catalog) — define block types
- [Editor runtime](/guides/editor-runtime) — embed the visual editor
- [Page runtime](/guides/page-runtime) — render published pages
- [Locales](/guides/locales) — translate editor chrome
- [@qubix-editor/editor/editor](/api/editor) — editor factory API
- [@qubix-editor/locale](/api/locale) — locale API
