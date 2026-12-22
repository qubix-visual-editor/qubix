# Introduction

Qubix is a React SDK for embedding a visual page editor in your application. You define a **catalog** of blocks (components), store pages as **JSON config**, and use two complementary runtimes:

- **Editor runtime** — drag-and-drop UI for content authors
- **Page runtime** — headless renderer for published pages

Unlike monolithic page builders, Qubix keeps block rendering in your React app. The SDK owns the on-page editor overlay; your catalog owns block markup and styles. The host keeps page JSON. The same JSON can be updated on the server with `createEditorCore` — see [Server-side automation](/guides/server-automation).

## What you build

1. **Catalog** — React components + `field.*` prop schemas
2. **Page config** — JSON describing blocks, layout, and modals
3. **Published page** renders JSON through `qubix.Page`
4. **Editable page** adds `onChange` and a lazy `qubix.Editor` for authorized users

## Package

The SDK is published as [`@qubix-editor/editor`](https://www.npmjs.com/package/@qubix-editor/editor) on npm. A separate package ([`@qubix-editor/locale`](/api/locale)) translates editor chrome (English by default). A separate dev-time CLI ([`@qubix-editor/cli`](/cli/create-block)) scaffolds custom blocks.

## Reference apps

| App | Purpose |
| --- | --- |
| [`apps/sandbox`](https://github.com/dmitryshelomanov/qubix-editor/tree/master/apps/sandbox) | Minimal editor integration with custom section blocks |
| [`apps/website`](https://github.com/dmitryshelomanov/qubix-editor/tree/master/apps/website) | Marketing site with live editor demo, slots, and list search |

## Next steps

- [Learning path](/overview/learning-path) — recommended reading order for the full docs
- [Getting Started](/overview/getting-started) — install and embed the editor in 5 minutes
- [Architecture](/overview/architecture) — mental model and data flow
- [Catalog & custom blocks](/guides/catalog) — define your first block
