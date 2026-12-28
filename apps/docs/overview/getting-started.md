---
title: Getting Started
description: Install @qubix-editor/editor and embed the on-page editor in a React + Vite app. The host owns JSON; published pages render separately.
---

# Getting Started

Embed the Qubix editor on a React page. This guide follows the sandbox reference app and stays in the browser: no server Core is required. Built-in blocks are attached with `withCatalogComponents`. A custom block can keep `component` on `defineBlock` from `/runtime`. If Node.js also needs to update the same JSON, keep field definitions in a [shared catalog](/guides/catalog#split-catalog-for-server-core).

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

## Set up a React project

Start with a [Vite React project](/installation/vite-react-setup). In `src/main.tsx`, mount the app in the root element.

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

Replace `src/App.tsx` with the following code. The app keeps the page in React state, so refreshing the browser resets edits.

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

export default function App() {
  const [page, update] = useState(initial.success ? initial.data : undefined);
  if (!page) return null;
  return (
    <qubix.Page config={page} onChange={update}>
      <qubix.Editor />
    </qubix.Page>
  );
}
```

Built-in `box`, `text`, `richText` and `image` already ship as a data catalog. `withCatalogComponents` attaches the React components. For a custom block, pass `component` to `defineBlock` from `@qubix-editor/editor/runtime`. See [Catalog & custom blocks](/guides/catalog).

## Render a published page

In the same file, omit the editor and pass only the validated config to render the original page.

```tsx
function PublishedPage() {
  return initial.success ? <qubix.Page config={initial.data} /> : null;
}
```

## Next steps

See the full [Learning path](/overview/learning-path) for a recommended reading order.

| Topic | Guide |
| --- | --- |
| Try editing together | [Collaboration](/guides/collaboration) |
| Let an agent edit the page | [Edit through MCP](/guides/mcp) |
| Define custom blocks | [Catalog & custom blocks](/guides/catalog) |
| Field definitions | [Field schema](/guides/field-schema) |
| Page JSON shape | [Page config](/guides/page-config) |
| Editor embedding | [Editor runtime](/guides/editor-runtime) |
| Editor language | [Locales](/guides/locales) |
| Scaffold a block | [qubix create block](/cli/create-block) |
