---
description: Embed a visual editor in a React page. Define a catalog, store the page as JSON, then render or edit it with Qubix.
---

# Introduction

Qubix is an embeddable visual editor for a React page. Writers change live components in place. Your app owns the page JSON, permissions and publishing.

<div class="intro-actions">

[Quick start →](/overview/getting-started) [Explore the API](/api/runtime) [Edit through MCP](/guides/mcp)

</div>

## How it works

1. **Define a catalog.** List the block types writers can insert and the fields they can edit.
2. **Store the page.** Keep block order, content and layout in JSON. Your app decides when to save or publish it.
3. **Render and edit.** The same runtime draws the page for readers. The editor loads when a writer opens it.

## Make the three pieces

These snippets follow one path: define a catalog, create a runtime, then open the editor or render the published page.

### Catalog

A catalog describes each block type and its editable fields. In a React-only app, pass the component on `defineBlock` from `/runtime`.

```tsx
import {
  createQubix,
  defineBlock,
  defineCatalog,
} from "@qubix-editor/editor/runtime";
import { field } from "@qubix-editor/editor/schema";

import { Hero } from "./Hero";

const catalog = defineCatalog([
  defineBlock({
    type: "hero",
    name: "Hero",
    component: Hero,
    props: {
      title: field.text({ label: "Title", default: "Hello world" }),
    },
  }),
]);

const qubix = createQubix({ catalog });
```

If Node.js also updates the same JSON, keep definitions in `/catalog` and attach components later. See [Catalog & custom blocks](/guides/catalog).

### Editor

Pass the current page and its state setter to `qubix.Page`. Mount `qubix.Editor` for writers. Check permissions on the server before saving.

```tsx
<qubix.Page config={page} onChange={setPage}>
  <qubix.Editor />
</qubix.Page>
```

See [Editor runtime](/guides/editor-runtime).

### Renderer

Published pages use the same runtime. Omit `onChange` and the editor.

```tsx
<qubix.Page config={page} />
```

Public routes that need `actions` or a standalone renderer can use `createRendererFromCatalog`. See [Page runtime](/guides/page-runtime).

The [quick start](/overview/getting-started) includes install, built-in blocks and a working first page.

## Docs sections

<div class="home-sections">

<div class="home-section">

**Getting started**

- [Quick start](/overview/getting-started) — install and embed the editor
- [Learning path](/overview/learning-path) — recommended reading order

</div>

<div class="home-section">

**Installation**

- [Packages & dependencies](/installation/packages) — npm package, peers and export paths
- [Vite & React](/installation/vite-react-setup) — app entry and styles
- [Editor CSS](/installation/editor-css) — editor and Box styles

</div>

<div class="home-section">

**Core concepts**

- [Architecture](/overview/architecture) — catalog paths, JSON and runtimes
- [Catalog & custom blocks](/guides/catalog) — React-only or split catalog
- [Field schema](/guides/field-schema) — `field.*` builders
- [Page config JSON](/guides/page-config) — block tree, layout and modals

</div>

<div class="home-section">

**Collaboration**

- [Enable collaboration](/guides/collaboration) — connect two editors to one room
- [Edit through MCP](/guides/mcp) — let an agent change the live page
- [Realtime client](/api/realtime-client) — `Collaboration` component and props

</div>

<div class="home-section">

**Runtimes**

- [Editor runtime](/guides/editor-runtime) — attach a lazy editor with `createQubix`
- [Page runtime](/guides/page-runtime) — render published JSON
- [Server-side automation](/guides/server-automation) — update JSON in Node.js

</div>

<div class="home-section">

**Components**

- [Built-in components](/guides/built-in-components) — Box, Text, RichText and Image
- [Slots & composition](/guides/slots) — nested content
- [Modals & modal links](/guides/modals) — modal pages

</div>

<div class="home-section">

**Styling & editing**

- [Editor styles](/guides/editor-styles) — overlay chrome vs block CSS
- [Responsive styling](/guides/responsive-styling) — mobile and desktop layout
- [Inline text editing](/guides/inline-editing) — canvas text editing

</div>

<div class="home-section">

**Integrations**

- [Locales](/guides/locales) — editor language
- [List search adapters](/guides/list-search-adapters) — external list search
- [Provider data & context](/guides/provider-data) — app context in blocks
- [qubix create block](/cli/create-block) — scaffold a block

</div>

<div class="home-section">

**API reference**

- [runtime](/api/runtime) — `createQubix`, React catalogs
- [catalog](/api/catalog) — data-only definitions
- [editor](/api/editor) — editor factory and hooks
- [core](/api/core) — `createEditorCore` commands

</div>

<div class="home-section">

**Examples**

- [Sandbox walkthrough](/examples/sandbox) — minimal Vite + React integration
- [Website demo walkthrough](/examples/website-demo) — marketing site with a live editor
- [Recipes](/examples/recipes) — Hero, Tabs and search patterns

</div>

</div>

## Optional next

- [Collaboration](/guides/collaboration) — several people edit one paragraph and see each other’s cursors.
- [Voice chat](/guides/collaboration#voice-chat) — talk to teammates without leaving the editor.
- [Edit through MCP](/guides/mcp) — an agent joins the room and changes the live page from chat.
- [Server-side automation](/guides/server-automation) — update the same page JSON in Node.js.
