---
title: Getting Started
description: Install @qubix-editor/editor and embed the on-page editor in a React + Vite app. The host owns JSON; published pages render separately.
---

# Getting Started

Embed the Qubix editor on a React page. This guide follows the sandbox reference app.

## Installation

Install the editor and its required peer dependencies:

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

See [Packages & peer dependencies](/installation/packages) for version requirements.

Try the [live editor](https://qubix-editor.dev) on qubix-editor.dev before you integrate locally.

## Setup a React project

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

Overlay styles ship with `@qubix-editor/editor/editor`. Public pages that only call `renderPage` do not load editor chrome.

## Minimal working example

Wire a catalog, keep JSON in the host, and mount the editor:

```tsx
import { useState } from "react";
import { coreQubixNodesCatalog } from "@qubix-editor/editor/catalog";
import { Box, Image, RichText, Text } from "@qubix-editor/editor/integration";
import { createQubix, withCatalogComponents } from "@qubix-editor/editor/runtime";

const catalog = withCatalogComponents(coreQubixNodesCatalog, {
  box: Box,
  text: Text,
  richText: RichText,
  image: Image,
});

const qubix = createQubix({ catalog });
const initial = qubix.validateConfig({ blocks: [qubix.createBlock("text")] });

function App() {
  const [page, update] = useState(initial.success ? initial.data : undefined);
  if (!page) return null;
  return (
    <qubix.Page config={page} onChange={update}>
      <qubix.Editor />
    </qubix.Page>
  );
}
```

## Render a published page

```tsx
function PublishedPage() {
  return initial.success ? <qubix.Page config={initial.data} /> : null;
}
```

## Next steps

See the full [Learning path](/overview/learning-path) for a recommended reading order.

| Topic | Guide |
| --- | --- |
| Define custom blocks | [Catalog & custom blocks](/guides/catalog) |
| Field definitions | [Field schema](/guides/field-schema) |
| Page JSON shape | [Page config](/guides/page-config) |
| Editor embedding | [Editor runtime](/guides/editor-runtime) |
| Editor language | [Locales](/guides/locales) |
| Scaffold a block | [qubix create block](/cli/create-block) |
