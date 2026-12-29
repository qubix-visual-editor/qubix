---
title: Quick start
description: Install @qubix-editor/editor and embed the on-page editor in a React + Vite app. The host owns JSON; published pages render separately.
---

# Quick start

Embed the Qubix editor on a React page in under two minutes using built-in blocks.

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

## Minimal working example

In any React 18+ app (for example, `npm create vite@latest`), replace `src/App.tsx` with the code below. The app keeps the page in React state, so refreshing the browser resets edits. A full Vite scaffold is on [Vite & React](/installation/vite-react-setup).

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

Run `npm run dev`, click **Open editor** in the top-right corner, and double-click the text block to edit it.

`@qubix-editor/editor/runtime` injects built-in Box CSS. Opening `qubix.Editor` loads overlay styles. The package supplies those styles. See [Editor CSS](/installation/editor-css).

Built-in `box`, `text`, `richText` and `image` already ship as a data catalog. `withCatalogComponents` attaches the React components. For a custom block, pass `component` to `defineBlock` from `@qubix-editor/editor/runtime`. If Node.js also needs to update the same JSON, keep field definitions in a [shared catalog](/guides/catalog#split-catalog-for-server-core). See [Catalog & custom blocks](/guides/catalog).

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
