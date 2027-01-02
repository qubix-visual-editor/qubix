# Packages & peer dependencies

## Choose a framework

Install one adapter for the host app. These examples target the workspace packages. Use local builds until the corresponding versions are released.

::: code-group

```bash [React]
npm install @qubix-editor/react zod@^4.1.5
```

```bash [Vue]
npm install @qubix-editor/vue zod@^4.1.5
```

```bash [Svelte]
npm install @qubix-editor/svelte zod@^4.1.5
```

```bash [Angular]
npm install @qubix-editor/angular zod@^4.1.5
```

:::

| Adapter | Framework peers |
| --- | --- |
| `@qubix-editor/react` | React and React DOM 18+ |
| `@qubix-editor/vue` | Vue 3.5.x or later 3.x |
| `@qubix-editor/svelte` | Svelte 5 |
| `@qubix-editor/angular` | Angular core, common and platform-browser 20.3.x |

The shared schema uses Zod `^4.1.5`. Vue, Angular and Svelte do not require React peers. The self-contained editing overlay includes its own React runtime. See [framework examples and SSR](/guides/frameworks).

## Existing React package

```bash
npm install @qubix-editor/editor
```

Published on npm as [`@qubix-editor/editor`](https://www.npmjs.com/package/@qubix-editor/editor).

## Required peer dependencies

For `@qubix-editor/editor` and `@qubix-editor/react`, install these peers in the React app.

| Package | Purpose |
| --- | --- |
| `react` | Block components and editor UI (>= 18) |
| `react-dom` | React DOM renderer (>= 18) |
| `zod` | Schema validation (^4.1.5) |

::: code-group

```bash [npm]
npm install @qubix-editor/editor zod
```

```bash [pnpm]
pnpm add @qubix-editor/editor zod
```

```bash [yarn]
yarn add @qubix-editor/editor zod
```

:::

## Locales

[`@qubix-editor/locale`](/api/locale) translates editor chrome (English by default). `@qubix-editor/editor` depends on it; install it in the host when you switch locale:

::: code-group

```bash [npm]
npm install @qubix-editor/locale
```

```bash [pnpm]
pnpm add @qubix-editor/locale
```

```bash [yarn]
yarn add @qubix-editor/locale
```

:::

```ts
import { setLocale } from "@qubix-editor/locale";
import "@qubix-editor/locale/ru";

setLocale("ru");
```

See [Locales](/guides/locales) for the full dayjs-style setup.

## Optional collaboration

The client ships in the Qubix repository as a Yarn workspace. Only the optional local server is a private Git submodule. The editor works without a server.

| Workspace | Role |
| --- | --- |
| [`@qubix-editor/realtime-client`](/api/realtime-client) | React component for joining a room, syncing edits and showing participants |
| [`@qubix-editor/mcp`](/guides/mcp) | Local stdio MCP server that joins an existing collaboration room |
| `realtime-server` | Private Node.js 22.13+ service that authenticates clients and hosts rooms |

[Add the client to a workspace](/api/realtime-client#add-the-package), [connect a React editor](/api/realtime-client#react-example) or [try it in two tabs](/guides/collaboration#enable-collaboration). After the room is open, an [MCP agent](/guides/mcp) can join it with `@qubix-editor/mcp`.

## CLI (dev-time only)

[`@qubix-editor/cli`](/cli/create-block) scaffolds custom blocks. Run with `npx` — no need to add it as a runtime dependency:

```bash
npx @qubix-editor/cli create block MySection
```

## Node.js

Use Node.js **22.13+** and Yarn Classic for the reference apps in this repository. The browser bundle has no Node requirement.

## Monorepo consumption

In the Qubix monorepo, Yarn workspaces resolve the local package by name:

```json
{
  "dependencies": {
    "@qubix-editor/editor": "*"
  }
}
```

Apps consume the built `dist` output. Build `@qubix-editor/editor` before running host apps (`yarn build`, or `yarn sandbox` / `yarn website` which run the editor in watch).

## Export subpaths

| Import | Description |
| --- | --- |
| `@qubix-editor/editor/core` | Headless document commands. Node-safe |
| `@qubix-editor/editor/editor` | On-page editor factory |
| `@qubix-editor/editor/catalog` | Data-only catalog definitions for Node.js and the browser |
| `@qubix-editor/editor/runtime` | React catalogs with `component`, `withCatalogComponents`, page renderer |
| `@qubix-editor/editor/schema` | Field builders. Node-safe |
| `@qubix-editor/editor/validation` | Page config types |
| `@qubix-editor/editor/integration` | Components and helpers |
| `@qubix-editor/editor/integration/qubix-layout.scss` | Layout mixins |
| `@qubix-editor/editor/integration/qubix-responsive.scss` | Responsive mixins |
| `@qubix-editor/locale` | Editor chrome translations (default `en`) |
| `@qubix-editor/locale/ru` | Registers Russian locale |

`/core`, `/catalog` and `/schema` run in Node.js. Attach React components from `/runtime`. See [API Reference](/api/editor) for full export lists.

## Bundle size

The public runtime and the editor share modules. With [on-demand loading](/guides/editor-runtime#when-the-editor-loads), the browser downloads editor chunks on activation and can fetch individual panels later. Measure the build you deploy to account for shared code and your chosen blocks.

Generate a bundle report from the repository root.

```bash
yarn workspace @qubix-editor/editor analyze
```

This writes Rollup visualizer reports to `packages/qubix/dist/analyze/` (`stats.html`, gzip/brotli).

## Related

- [Quick start](/overview/getting-started) — minimal editor embed
- [Locales](/guides/locales) — switch editor language
- [Vite / React setup](/installation/vite-react-setup) — project configuration
- [@qubix-editor/editor/editor](/api/editor) — editor factory exports
- [@qubix-editor/locale](/api/locale) — locale API
