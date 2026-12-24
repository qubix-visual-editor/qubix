---
title: Getting Started
description: Install @qubix-editor/editor and embed the visual editor in a React + Vite app. Import editor CSS, mount createEditorFromCatalog, and validate page config.
---

# Getting Started

Embed the Qubix editor in a React + Vite app. This guide follows the minimal pattern from the sandbox reference app.

## Installation

Install the editor and its required peer dependencies:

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

See [Packages & peer dependencies](/installation/packages) for version requirements.

Try the [live editor demo](https://qubix-editor.dev/demo) on qubix-editor.dev before you integrate locally.

## Import editor styles

Import `@qubix-editor/editor/editor.css` **only on pages that mount the editor** — not on public marketing pages.

```tsx
// main.tsx
import "@qubix-editor/editor/editor.css";
```

See [Editor CSS](/installation/editor-css) for host shell layout tips.

## Setup a React project

::: code-group

```tsx [React]
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@qubix-editor/editor/editor.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

:::

## Minimal working example

Wire a catalog, validate page config, and render the editor:

```tsx
import { coreQubixNodesCatalog } from "@qubix-editor/editor/catalog";
import { createEditorFromCatalog } from "@qubix-editor/editor/editor";
import { Box, Image, RichText, Text } from "@qubix-editor/editor/integration";
import { withCatalogComponents } from "@qubix-editor/editor/runtime";

const catalog = withCatalogComponents(coreQubixNodesCatalog, {
  box: Box,
  text: Text,
  richText: RichText,
  image: Image,
});

const { renderEditor, validateConfig } = createEditorFromCatalog({ catalog });

const pageConfig = {
  version: "1.0.0",
  blocks: [],
  modals: {},
};

const result = validateConfig(pageConfig);

function App() {
  if (!result.success) {
    return null;
  }

  const editor = renderEditor({
    persistence: {
      getConfig: async () => result.data,
      uploadFile: async (file) => URL.createObjectURL(file),
    },
  });

  return <div className="doc-editor">{editor}</div>;
}
```

Host CSS for a flex shell:

```css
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

## Render a published page

For production pages (no editor chrome), use the page runtime:

```tsx
import { createRendererFromCatalog } from "@qubix-editor/editor/runtime";

const { renderPage, validateConfig } = createRendererFromCatalog({ catalog });

const result = validateConfig(savedPageConfig);
if (result.success) {
  renderPage(result.data, { mode: "desktop" });
}
```

See [Page runtime](/guides/page-runtime) for details.

## Next steps

See the full [Learning path](/overview/learning-path) for a recommended reading order.

| Topic | Guide |
| --- | --- |
| Define custom blocks | [Catalog & custom blocks](/guides/catalog) |
| Field definitions | [Field schema](/guides/field-schema) |
| Page JSON shape | [Page config](/guides/page-config) |
| Editor embedding | [Editor runtime](/guides/editor-runtime) |
| Editor language | [Locales](/guides/locales) |
| Styling integration | [Editor styles](/guides/editor-styles) |
| Scaffold a block | [qubix create block](/cli/create-block) |
