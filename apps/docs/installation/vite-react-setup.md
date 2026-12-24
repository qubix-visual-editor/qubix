# Vite / React setup

Qubix works with any React 18+ setup. Vite is the recommended bundler — it matches the reference apps in this monorepo.

## Create a Vite + React project

```bash
npm create vite@latest my-qubix-app -- --template react-ts
cd my-qubix-app
npm install @qubix-editor/editor zod effector effector-react
```

## Entry point

Import editor CSS once at the app entry (editor routes only):

```tsx
// src/main.tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@qubix-editor/editor/editor.css";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

## Editor host shell

Give the editor a flex column with bounded height:

```css
/* App.css */
.doc-editor {
  display: flex;
  flex-direction: column;
  height: 100svh;
}

.doc-editor [data-qubix-editor] {
  flex: 1 1 0;
  min-height: 0;
}
```

Do **not** set `height: auto` on `[data-qubix-editor]` inside a flex host — it collapses the editor to zero height.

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

Qubix ships `.d.ts` types via package exports. Define a typed node union for end-to-end inference:

```tsx
import type { QubixNode } from "@qubix-editor/editor/validation";
import type { InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";

type MySectionProps = InferPropsFromFieldDefinitions<typeof mySectionCatalogProps>;
type CustomQubixNode = QubixNode<"docMySection", MySectionProps>;

type AppQubixNode = CoreQubixNode | CustomQubixNode;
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
