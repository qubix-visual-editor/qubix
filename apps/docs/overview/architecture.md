---
title: Architecture
description: How Qubix separates catalog definitions, page config JSON, an on-page editor, and a headless renderer for published pages.
---

# Architecture

The host supplies a block catalog and a JSON page config. A single `createQubix` instance renders the page and can attach an editor on demand.

<ArchitectureFlow />

`createQubix` prepares the catalog and validator once. Each `Page` keeps its own canvas, responsive layout and modal state in the page runtime. The canvas renders through `QubixProvider` in both modes.

The optional `Editor` loads `QubixEditorProvider`, selection, history and controls on first activation. The editor runs alongside the canvas. Opening and closing it keeps the same block elements, including local form values. See [the React examples](/guides/editor-runtime).

## Catalog

A catalog item describes one block type:

| Piece | Role |
| --- | --- |
| `type` | Stable id, e.g. `"docHeroSection"` |
| `component` | React component that renders the block |
| `props` | `field.*` definitions → Zod schema + inspector UI |
| `editor` | Name, description, layer icon for the block picker |

Catalog items are assembled with `defineBlock`, `defineCatalog`, `withCatalogComponents`, or `mergeQubixNodeCatalogs`. See [Catalog & custom blocks](/guides/catalog).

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

`createEditorFromCatalog` from `@qubix-editor/editor/editor` returns:

- `Provider` — renders the page and the editing overlay. The host owns JSON and receives updates in `onChange`
- `Controls` — launcher and properties panel
- `validateConfig(input)` — safe-parse page JSON against your catalog

Authors persist JSON through `persistence.onSaveDraft` / `onPublish`. File fields use `persistence.uploadFile` when the host supplies it.

## Live collaboration

The host passes a stable page ID as the room name to the [optional collaboration client](/installation/packages#optional-collaboration). Hono handles HTTP and Hocuspocus handles WebSocket connections on the same Node.js server.

1. **Check availability.** The client calls `GET /collaboration/health` without a token. This public endpoint returns `{ "ok": true }` when the service is reachable. The client then shows the sign-in form. This check grants no room access.
2. **Join a room.** Even with a saved token, the client waits for the user to click **Join**. It sends the project token as a Bearer credential to `GET /collaboration/session?room=…`. If the room is missing, the client sends its current Yjs state via `POST` to the same URL. Both requests require a valid token and an allowed site origin.
3. **Sync edits.** The client opens a WebSocket at `/collaboration` using the session UUID as the document name. Hocuspocus checks the token and origin again and verifies that the session belongs to the project. Yjs synchronizes block edits and Tiptap text. Awareness shares selected blocks and cursors over the same connection.

SQLite stores project token hashes, allowed origins and revocations. Rooms live in process memory. When the last participant explicitly leaves, the server removes the room immediately. After an unexpected disconnect of the last participant, the server keeps the room for 30 seconds. Once it expires, a reconnecting client can recreate it from its local state. If someone else has already created a new session, the editor asks before joining it.

The host still saves and publishes page JSON. Reopening the editor starts from the version the host supplies.

## Page runtime

`createRendererFromCatalog` returns:

- `renderPage(pageConfig, options)` — renders blocks without editor chrome
- `validateConfig(input)` — same validation as the editor path

Use this on public-facing routes.

## Import paths

| Path | Use for |
| --- | --- |
| `@qubix-editor/editor/catalog` | Core catalog, `defineBlock`, `defineCatalog`, `withCatalogComponents` |
| `@qubix-editor/editor/editor` | `createEditorFromCatalog`, `useEditor`, list search adapters |
| `@qubix-editor/editor/core` | `createEditorCore` for headless commands |
| `@qubix-editor/editor/runtime` | `createQubix`, `createRendererFromCatalog`, re-exports catalog helpers |
| `@qubix-editor/editor/schema` | `field.*` builders, `InferPropsFromFieldDefinitions` |
| `@qubix-editor/editor/validation` | Page config types and base schemas |
| `@qubix-editor/editor/integration` | Block components, layout helpers, context hooks |
| `@qubix-editor/locale` | Editor chrome translations (default English) |
| `@qubix-editor/locale/ru` | Registers Russian locale (side-effect import) |

`@qubix-editor/editor/runtime` re-exports everything from `@qubix-editor/editor/catalog`. Prefer `catalog` when defining blocks and `runtime` when rendering published pages.

## Data flow summary

1. Define catalog → generates schemas and editor metadata
2. Host stores page config JSON
3. Author edits on the site → editor writes JSON through `onChange`
4. Persist JSON → your storage (API, CMS, file)
5. Server jobs can load that JSON, run `createEditorCore`, and write it back
6. Publish → validate + `renderPage` with the same catalog

## Related

- [Catalog & custom blocks](/guides/catalog) — define block types
- [Editor runtime](/guides/editor-runtime) — embed the on-page editor
- [Page runtime](/guides/page-runtime) — render published pages
- [Server-side automation](/guides/server-automation) — update page JSON on the server
- [Locales](/guides/locales) — translate editor chrome
- [@qubix-editor/editor/core](/api/core) — headless commands
- [@qubix-editor/editor/editor](/api/editor) — editor factory API
- [@qubix-editor/locale](/api/locale) — locale API
