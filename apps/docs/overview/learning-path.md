# Learning path

Recommended reading order for integrating Qubix into a React app. You can follow it top to bottom or jump to a section that matches your current task.

## 1. Understand the model

Start with the big picture — the two catalog paths, page config, and the runtimes:

1. [Introduction](/) — what Qubix is, catalog, editor, renderer and docs sections
2. [Architecture](/overview/architecture) — React-only catalog or split catalog for server Core
3. [Getting Started](/overview/getting-started) — install and embed the editor

## 2. Install and configure

Set up your host app before defining custom blocks:

1. [Packages & peer dependencies](/installation/packages) — npm package, peers, export subpaths
2. [Vite / React setup](/installation/vite-react-setup) — entry point, SCSS/Tailwind
3. [Editor CSS](/installation/editor-css) — auto-injected editor and Box styles

## 3. Core concepts

Define blocks and page data:

1. [Catalog & custom blocks](/guides/catalog) — React-only `defineBlock`, shared catalog, `withCatalogComponents`
2. [Field schema (field.*)](/guides/field-schema) — prop definitions and Zod schemas
3. [Page config JSON](/guides/page-config) — block tree, layout, modals
4. [Page variables](/guides/variables) — reuse values across blocks and modals
5. [Validation & typing](/guides/validation) — safe-parse and typed unions

## 4. Runtimes

Wire the editor for authors, the renderer for published pages, and server jobs that mutate the same JSON:

1. [Editor runtime](/guides/editor-runtime) — attach a lazy editor with `createQubix`
2. [Page runtime](/guides/page-runtime) — `createRendererFromCatalog`, `renderPage({ actions })`
3. [Server-side automation](/guides/server-automation) — `createEditorCore` for cron, webhooks, and generated pages

## 5. Components, styling, and advanced topics

Pick guides as needed:

| Topic | Guide |
| --- | --- |
| Box, Text, RichText, Image | [Built-in components](/guides/built-in-components) |
| Nested content | [Slots & composition](/guides/slots) |
| Modal pages | [Modals & modal links](/guides/modals) |
| Overlay chrome vs block CSS | [Editor styles](/guides/editor-styles) |
| Mobile / desktop layout | [Responsive styling](/guides/responsive-styling) |
| Canvas text editing | [Inline text editing](/guides/inline-editing) |
| External list search | [List search adapters](/guides/list-search-adapters) |
| App context in blocks | [Provider data & context](/guides/provider-data) |
| Collaborative editing | [Enable collaboration](/guides/collaboration) |
| Agent edits in a live room | [Edit through MCP](/guides/mcp) |
| Editor language | [Locales](/guides/locales) |

Scaffold a new block with the CLI: [qubix create block](/cli/create-block).

## 6. API reference

Use guides for concepts and API pages for exports and types:

| Import path | API page |
| --- | --- |
| `@qubix-editor/editor/core` | [@qubix-editor/editor/core](/api/core) |
| `@qubix-editor/editor/editor` | [@qubix-editor/editor/editor](/api/editor) |
| `@qubix-editor/editor/catalog` | [@qubix-editor/editor/catalog](/api/catalog) |
| `@qubix-editor/editor/runtime` | [@qubix-editor/editor/runtime](/api/runtime) |
| `@qubix-editor/editor/schema` | [@qubix-editor/editor/schema](/api/schema) |
| `@qubix-editor/editor/validation` | [@qubix-editor/editor/validation](/api/validation) |
| `@qubix-editor/editor/integration` | [@qubix-editor/editor/integration](/api/integration) |
| `@qubix-editor/realtime-client` | [React collaboration client](/api/realtime-client) |
| `@qubix-editor/locale` | [@qubix-editor/locale](/api/locale) |
| CSS & SCSS assets | [CSS & SCSS assets](/api/assets) |

## 7. Examples

Study reference apps in the monorepo:

1. [Sandbox walkthrough](/examples/sandbox) — minimal Vite + React integration
2. [Website demo walkthrough](/examples/website-demo) — marketing site with live editor
3. [Recipes](/examples/recipes) — focused patterns (Hero, Tabs, npm search)

## Related

- [Getting Started](/overview/getting-started) — hands-on first embed
- [Architecture](/overview/architecture) — catalog paths and mental model diagram
