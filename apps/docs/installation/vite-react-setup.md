# Vite / React setup

Qubix works with any React 18+ setup. Vite is the recommended bundler — it matches the reference apps in this monorepo.

## Create a Vite + React project

```bash
npm create vite@latest my-qubix-app -- --template react-ts
cd my-qubix-app
npm install @qubix-editor/editor zod
```

## Entry point

The on-page editor ships overlay styles with `@qubix-editor/editor/editor`. Built-in Box CSS ships with both `/editor` and `/runtime`. Public pages do not load editor chrome.

```tsx
// src/main.tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

## Editor host

`Provider` renders the page in place. `Controls` mounts a floating overlay — the host page does not need a fullscreen editor shell.

## SCSS in custom blocks

If your blocks use SCSS modules with Qubix layout mixins, add `sass`:

```bash
npm install -D sass
```

Import mixins from package exports:

```scss
@use "@qubix-editor/editor/integration/qubix-layout.scss" as *;
@use "@qubix-editor/editor/integration/qubix-responsive.scss" as *;
```

## Tailwind in custom blocks

Tailwind classes on `[data-qubix-root]` use **your host's** Tailwind build. Configure Tailwind in your app as usual — the editor does not ship Tailwind utilities for catalog blocks.

For device-aware classes in JS, use `responsiveClass()` from `@qubix-editor/editor/integration`. See [Responsive styling](/guides/responsive-styling).

## TypeScript

Qubix ships `.d.ts` types via package exports. Derive the node union from your catalog. Adding a block updates the union automatically.

```tsx
import type { CoreQubixNode, InferCatalogBlock } from "@qubix-editor/editor/catalog";
import type { customCatalog } from "./catalog";

export type AppQubixNode = CoreQubixNode | InferCatalogBlock<typeof customCatalog>;
```

Pass `AppQubixNode` to `createEditorFromCatalog<AppQubixNode>(...)`.

## Monorepo setup

Reference apps:

- [`apps/sandbox`](https://github.com/dmitryshelomanov/qubix-editor/tree/master/apps/sandbox) — minimal Vite + React + SCSS blocks
- [`apps/website`](https://github.com/dmitryshelomanov/qubix-editor/tree/master/apps/website) — Vite + React + Tailwind + live demo

Sandbox depends on the local `@qubix-editor/editor` workspace package (`"*"`) and consumes its built `dist`. Prefer `yarn sandbox` / `yarn website` so the editor watch build stays in sync.

## Next steps

- [Getting Started](/overview/getting-started) — minimal editor embed
- [Catalog & custom blocks](/guides/catalog) — define blocks
- [Editor CSS](/installation/editor-css) — style integration details
