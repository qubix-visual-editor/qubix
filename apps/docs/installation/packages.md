# Packages & peer dependencies

## Main package

```bash
npm install @qubix-editor/editor
```

Published on npm as [`@qubix-editor/editor`](https://www.npmjs.com/package/@qubix-editor/editor).

## Required peer dependencies

Install these in your host app:

| Package | Purpose |
| --- | --- |
| `react` | Block components and editor UI (>= 18) |
| `react-dom` | React DOM renderer |
| `zod` | Schema validation (^4.x) |
| `effector` | Editor state management |
| `effector-react` | React bindings for Effector |

::: code-group

```bash [npm]
npm install @qubix-editor/editor zod effector effector-react
```

```bash [pnpm]
pnpm add @qubix-editor/editor zod effector effector-react
```

```bash [yarn]
yarn add @qubix-editor/editor zod effector effector-react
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

## CLI (dev-time only)

[`@qubix-editor/cli`](/cli/create-block) scaffolds custom blocks. Run with `npx` — no need to add it as a runtime dependency:

```bash
npx @qubix-editor/cli create block MySection
```

## Node.js

Node.js **18+** for development tooling. The browser bundle has no Node requirement.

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
| `@qubix-editor/editor/editor` | Editor factory |
| `@qubix-editor/editor/catalog` | Catalog primitives |
| `@qubix-editor/editor/runtime` | Page renderer + catalog re-exports |
| `@qubix-editor/editor/schema` | Field builders |
| `@qubix-editor/editor/validation` | Page config types |
| `@qubix-editor/editor/integration` | Components and helpers |
| `@qubix-editor/editor/editor.css` | Editor styles |
| `@qubix-editor/editor/integration/qubix-layout.scss` | Layout mixins |
| `@qubix-editor/editor/integration/qubix-responsive.scss` | Responsive mixins |
| `@qubix-editor/locale` | Editor chrome translations (default `en`) |
| `@qubix-editor/locale/ru` | Registers Russian locale |

See [API Reference](/api/editor) for full export lists.

## Bundle size

Published entries are tree-shakeable. Peer dependencies (`react`, `react-dom`, `effector`, `effector-react`, `zod`, `@qubix-editor/locale`, `clsx`) are **external** — they are not included in the sizes below.

Approximate gzip sizes from the `@qubix-editor/editor` lib build:

| Surface | Entry | Gzip |
| --- | --- |
| Public site | `@qubix-editor/editor/runtime` | ~15 kB |
| Admin app | `@qubix-editor/editor/editor` | ~455 kB JS + ~49 kB CSS (~504 kB) |

Import `@qubix-editor/editor/editor.css` only on admin/editor routes. Public pages that use `createRendererFromCatalog` do not need editor chrome CSS.

To re-measure locally from the monorepo:

```bash
yarn workspace @qubix-editor/editor analyze
```

This writes Rollup visualizer reports to `packages/qubix/dist/analyze/` (`stats.html`, gzip/brotli).

## Related

- [Getting Started](/overview/getting-started) — minimal editor embed
- [Locales](/guides/locales) — switch editor language
- [Vite / React setup](/installation/vite-react-setup) — project configuration
- [@qubix-editor/editor/editor](/api/editor) — editor factory exports
- [@qubix-editor/locale](/api/locale) — locale API
