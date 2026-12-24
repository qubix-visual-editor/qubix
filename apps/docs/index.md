---
layout: home
title: Qubix — Visual editor SDK for React
description: Define a block catalog, embed the editor, and render published pages from validated JSON in your React app.

hero:
  name: Qubix
  text: Visual editor SDK for React
  tagline: Define a block catalog, embed the editor, render published pages from JSON.
  image:
    src: /logo.svg
    alt: Qubix
  actions:
    - theme: brand
      text: Get Started
      link: /overview/getting-started
    - theme: alt
      text: API Reference
      link: /api/editor

features:
  - title: Catalog-driven blocks
    details: Declare blocks with field.* schemas. The editor sidebar, validation, and defaults are generated automatically.
  - title: Editor + runtime
    details: createEditorFromCatalog for the visual editor. createRendererFromCatalog for headless published pages.
  - title: First-class React blocks
    details: Custom blocks are plain React components. Use SCSS modules, Tailwind, or CSS — your host app owns block styling.
  - title: Typed page config
    details: End-to-end TypeScript from catalog definitions through page JSON validation to render.
---

## Explore the docs

| | |
| --- | --- |
| **New to Qubix?** | [Getting Started](/overview/getting-started) — install and embed the editor |
| **Full roadmap** | [Learning path](/overview/learning-path) — recommended reading order |
| **Define blocks** | [Catalog & custom blocks](/guides/catalog) — components and field schemas |
| **API lookup** | [API Reference](/api/editor) — exports, types, and params |
| **See it in action** | [Sandbox walkthrough](/examples/sandbox) — minimal reference app |
| **Mental model** | [Architecture](/overview/architecture) — catalog, config, runtimes |

## Quick install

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

```tsx
import "@qubix-editor/editor/editor.css";
import { createEditorFromCatalog } from "@qubix-editor/editor/editor";

const { renderEditor, validateConfig } = createEditorFromCatalog({ catalog });

const result = validateConfig(pageConfig);

if (result.success) {
  renderEditor({
    persistence: {
      getConfig: async () => result.data,
      uploadFile: async (file) => URL.createObjectURL(file),
    },
  });
}
```

See [Getting Started](/overview/getting-started) for a complete walkthrough.
