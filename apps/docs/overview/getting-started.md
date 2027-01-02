---
title: Quick start
description: Install the React, Vue, Angular or Svelte adapter, render a page and enable browser editing.
---

# Quick start

Choose your framework in each example. You’ll create a page with one text block, edit it in the browser and render a public copy.

## Installation

In an existing React 18+, Vue 3.5, Angular 20.3 or Svelte 5 app, install the matching adapter and Zod. These examples target the multi-framework workspace. Use local builds until the corresponding packages are published.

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

Already using `@qubix-editor/editor` in React? Keep importing from `@qubix-editor/editor/runtime`. See [packages and peers](/installation/packages).

## Create the runtime

Start `qubix.ts` with the adapter for your app. `builtInCatalog` includes Box, Text, RichText and Image.

::: code-group

```ts [React]
import { builtInCatalog, createQubix } from "@qubix-editor/react/runtime";

export const qubix = createQubix({ catalog: builtInCatalog });
```

```ts [Vue]
import { builtInCatalog, createQubix } from "@qubix-editor/vue/runtime";

export const qubix = createQubix({ catalog: builtInCatalog });
```

```ts [Svelte]
import { builtInCatalog, createQubix } from "@qubix-editor/svelte/runtime";

export const qubix = createQubix({ catalog: builtInCatalog });
```

```ts [Angular]
import { builtInCatalog, createQubix } from "@qubix-editor/angular/runtime";

export const qubix = createQubix({ catalog: builtInCatalog });
```

:::

Append this shared code to `qubix.ts`. Validation applies defaults and checks the content against your catalog.

```ts
const text = qubix.createBlock("text", { props: { text: "Hello, Qubix!" } });
const result = qubix.validateConfig({ blocks: [text] });
if (!result.success) throw result.error;

export const initialPage = result.data;
```

## Minimal working example

Mount the page in a browser route. Click **Open editor** and double-click the text to edit it. This example keeps edits in memory until refresh.

::: code-group

```tsx [React]
// App.tsx
import { useState } from "react";
import { initialPage, qubix } from "./qubix";

export default function App() {
  const [draft, setDraft] = useState(initialPage);
  return (
    <qubix.Page config={draft} onChange={setDraft}>
      <qubix.Editor />
    </qubix.Page>
  );
}
```

```vue [Vue]
<!-- App.vue -->
<script setup lang="ts">
import { shallowRef } from "vue";
import { initialPage, qubix } from "./qubix";

const { Page, Editor } = qubix;
const draft = shallowRef(initialPage);
</script>

<template>
  <Page v-model:config="draft">
    <Editor />
  </Page>
</template>
```

```svelte [Svelte]
<script lang="ts">
  import type { PageConfig } from "@qubix-editor/svelte/validation";
  import { initialPage, qubix } from "./qubix";

  const { Page, Editor } = qubix;
  let draft = $state.raw<PageConfig>(initialPage);
</script>

<Page config={draft} onChange={(page) => (draft = page)}>
  <Editor />
</Page>
```

```ts [Angular]
// app.component.ts
import { Component, signal } from "@angular/core";
import { QubixPage, QubixEditor } from "@qubix-editor/angular/runtime";
import { initialPage, qubix } from "./qubix";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [QubixPage, QubixEditor],
  template: `
    <qubix-page [runtime]="qubix" [config]="draft()" (configChange)="draft.set($event)">
      <qubix-editor-controls />
    </qubix-page>
  `,
})
export class AppComponent {
  readonly qubix = qubix;
  readonly draft = signal(initialPage);
}
```

:::

Use `onSave` and `onPublish` for persistence. Only mount the controls for authorized users. See [custom blocks and editor callbacks](/guides/frameworks).

## Render a published page

Load the saved JSON, validate it with `qubix.validateConfig` and pass the successful result’s `data` as `page`. For the demo, use `initialPage`. Keep `Page` from `qubix` in Vue or `QubixPage` in the Angular imports.

::: code-group

```tsx [React]
<qubix.Page config={page} />
```

```vue [Vue]
<template>
  <Page :config="page" />
</template>
```

```svelte [Svelte]
<qubix.Page config={page} />
```

```html [Angular]
<qubix-page [runtime]="qubix" [config]="page" />
```

:::

For a public route in React, Vue, Angular or Svelte, [`createRendererFromCatalog`](/guides/page-runtime#basic-usage) also lets you validate and render JSON without creating `qubix`.

The same page component works in an [SSR build](/guides/frameworks#server-rendering). Use the same serialized document on the server and client. Creating new blocks during hydration generates different IDs.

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
