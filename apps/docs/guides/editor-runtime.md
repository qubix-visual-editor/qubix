---
title: Editor runtime
description: Render a page and attach a lazy visual editor in React.
---

# Editor runtime

```tsx
import { createQubix } from "@qubix-editor/editor/runtime";

const qubix = createQubix({ catalogGroups, renderModal });

function PublishedPage() {
  const { page } = usePage("home");
  return <qubix.Page config={page} />;
}

function HomePage({ canEdit }: { canEdit: boolean }) {
  const { page, update, save, publish, uploadFile } = usePage("home");
  return (
    <qubix.Page config={page} onChange={update}>
      {canEdit && (
        <qubix.Editor onSave={save} onPublish={publish} uploadFile={uploadFile} />
      )}
    </qubix.Page>
  );
}
```

Your application supplies `usePage`, the catalog and any modal renderer. Keep the factory outside React components. The host checks permissions and stores validated JSON. Opening the editor loads its code and styles on demand.

## When the editor loads

| Page state | What runs on the page |
| --- | --- |
| `<qubix.Page config={page} />` | Page runtime and block components |
| `Page` with `onChange` and an inactive `Editor` | The same page with a launcher |
| First activation by click, `active={true}` or `defaultActive` | The editor provider, UI and options |
| Close and reopen | Reuses the loaded modules and the mounted editor’s history |

Without `onChange`, `Editor` stays disabled and renders no launcher. A failed import keeps the public page mounted and offers a retry. The canvas keeps `data-qubix-container` throughout. It gains `data-qubix-canvas` and `data-editor-editing` only during editing.

### What ships in the initial bundle

`createQubix` includes the shared renderer, catalog and validation logic, responsive layout, modal handling and a small launcher. Hiding the launcher does not necessarily remove its code from the bundle. In the [sandbox](/examples/sandbox#check-the-public-page), the public page and the page with a closed editor request the same initial JavaScript files.

First activation loads `QubixEditorProvider`, selection, undo history and editor controls. Individual panels can load later as you use them. Setting `active={true}` or `defaultActive` on a writable page opens the editor immediately.

## Load on demand

```tsx
const qubix = createQubix({
  catalogGroups,
  loadEditorOptions: () => import("./editorOptions").then((m) => m.options),
});
```

Export `options` with `templates`, `listSearchAdapters`, `colorPresets` or `supportsHeight`. Keep editor imports inside this module. Static imports of `@qubix-editor/editor/editor` in the host can pull editing code into the initial bundle.

The same rule applies to host dependencies. For example, the sandbox loads the [full Russian dictionary](/api/locale#load-russian-editor-messages-on-demand) with the editor options and uses React's `lazy` to import the optional collaboration client.

## Collaboration

Pass a render callback to `qubix.Editor`. It receives the editor API for the current page. Forward it to the [realtime client](/api/realtime-client) together with the document ID.

```tsx
import { Collaboration } from "@qubix-editor/realtime-client";

<qubix.Editor
  collaboration={(api) => <Collaboration api={api} room={pageId} />}
/>
```

This uses `/collaboration` on the current origin. See [the full example](/api/realtime-client#react-example) or [load the client on demand](/api/realtime-client#load-the-client-on-demand).

## Independent pages

```tsx
function Storefront() {
  const banner = usePage("banner");
  const content = usePage("content");
  return (
    <>
      <qubix.Page config={banner.page} onChange={banner.update}>
        <qubix.Editor placement="top-left" onSave={banner.save} />
      </qubix.Page>
      <ProductCatalog />
      <qubix.Page config={content.page} onChange={content.update}>
        <qubix.Editor placement="top-right" onSave={content.save} />
      </qubix.Page>
    </>
  );
}
```

Pages can use different catalogs and reuse block IDs. Each session has a separate selection and history. Shortcuts follow the active canvas or panel. Closing the panel keeps history while the editor remains mounted. Use `active` with `onActiveChange` to switch between published JSON and an in-memory draft. For local state use `defaultActive`.

## Parameters

`createQubix` accepts:

| Param | Required | Description |
| --- | --- | --- |
| `catalog` or `catalogGroups` | Yes (one of) | Block definitions |
| `loadEditorOptions` | No | Load templates, adapters, color presets and resize rules on first activation |
| `listSearchAdapters` | No | External search for list fields |
| `providerData` | No | Default context data passed to blocks |
| `actionNames` | No | Action-link names shown in editor link picker (`action://...`) |
| `renderModal` | No | Custom modal host renderer |
| `supportsHeight` | No | Per-block height resize support |
| `colorPresets` | No | Color picker presets |
| `templates` | No | Predefined block sets shown in the insert menu (`createCatalogTemplates`) |

Build templates from the catalog so block factories stay typed:

```tsx
import { createCatalogTemplates } from "@qubix-editor/editor/catalog";

const templates = createCatalogTemplates(catalog, [
  {
    id: "hero-section",
    title: "Hero",
    blocks: (create) => [create("docHeroSection", { props: { heading: "Welcome" } })],
  },
]);

createQubix({ catalog, templates, actionNames: ["addToCart"] });
```

## Persistence

| Method | Required | Description |
| --- | --- | --- |
| `uploadFile` | No | Enables preview and file upload on URL fields with `accept` |
| `onSave` | No | Save draft — shows **Save** in the panel when set |
| `onPublish` | No | Publish page — shows **Publish** in the panel when set |

Without `uploadFile`, image fields stay URL inputs.

### Runtime actions

Use top-level `actionNames` in `createQubix` to expose selectable action links in the editor link picker (`action://...`). Names are for authoring only — they do not register handlers.

Wire real handlers on the published page via `renderPage({ actions })` — see [Page runtime](/guides/page-runtime). During editing, pass `actions` on `qubix.Page` if the live page should run them.

## validateConfig

Returns a safe-parse result:

```tsx
const result = qubix.validateConfig(rawJson);

if (result.success) {
  // result.data is typed PageConfig
} else {
  // result.error — Zod validation issues
}
```

Pass a document with a `blocks` array. The validator supplies missing `version` and `modals` values and checks block props against the catalog. Use `qubix.createBlock` to initialize new blocks with field defaults.

## Catalog groups vs flat catalog

```tsx
createQubix({ catalogGroups: [{ title: "Basic", catalog }] });
createQubix({ catalog: mergedCatalog });
```

## Editor features

The on-page editor includes:

- Live page rendering with the catalog components
- Block selection, drag-and-drop, and a canvas toolbar
- Layers and component insert panel
- Inspector fields from `field.*` schemas, including image preview and upload
- Inline text editing
- [Collaboration](/guides/collaboration) with the optional client
- [Variables panel](/guides/variables) to manage shared values and find undefined references
- Device preview
- History (undo / redo)
- Save / Publish when persistence callbacks are set

## Related

- [Page runtime](/guides/page-runtime) — publish path without editor chrome
- [Server-side automation](/guides/server-automation) — mutate the same JSON on the server
- [Catalog & custom blocks](/guides/catalog) — `createCatalogTemplates`
- [Locales](/guides/locales) — translate editor chrome (`@qubix-editor/locale`)
- [Provider data & context](/guides/provider-data) — pass data to blocks
- [List search adapters](/guides/list-search-adapters) — external list search
- [@qubix-editor/editor/editor](/api/editor) — legacy Provider and Controls API
