---
description: Embed a visual editor in a React page. Define a catalog, store the page as JSON, then render or edit it with Qubix.
---

# Introduction

Qubix is an embeddable visual editor for a React page. Writers change live components in place. Your app owns the page JSON, permissions and publishing.

<div class="intro-actions">

[Quick start →](/overview/getting-started) [Explore the API](/api/runtime) [Edit through MCP](/guides/mcp) [Self-host collaboration](/self-hosted/setup)

</div>

## How it works

1. **Define a catalog.** List the block types writers can insert and the fields they can edit.
2. **Store the page.** Keep block order, content and layout in JSON. Your app decides when to save or publish it.
3. **Render and edit.** The same runtime draws the page for readers. The editor loads when a writer opens it.

## Make the three pieces

These snippets follow one path: define a catalog, create a runtime, then open the editor or render the published page.

### Catalog

A catalog describes each block type and its editable fields. In a React-only app, pass the component on `defineBlock` from `/runtime`.

`Hero` is a normal React component. Qubix passes the field values from the catalog as props.

```tsx
export function Hero({ title }: { title: string }) {
  return <h1>{title}</h1>;
}
```

```tsx
import {
  createQubix,
  defineBlock,
  defineCatalog,
} from "@qubix-editor/editor/runtime";
import { field } from "@qubix-editor/editor/schema";

import { Hero } from "./Hero";

const catalog = defineCatalog([
  defineBlock({
    type: "hero",
    name: "Hero",
    component: Hero,
    props: {
      title: field.text({ label: "Title", default: "Hello world" }),
    },
  }),
]);

const qubix = createQubix({ catalog });
```

If Node.js also updates the same JSON, keep definitions in `/catalog` and attach components later. See [Catalog & custom blocks](/guides/catalog).

### Editor

`qubix.validateConfig` fills missing `version` and `modals`. `qubix.createBlock("hero")` uses the catalog defaults, including `title: "Hello world"`. Pass the validated page and its state setter to `qubix.Page`. Mount `qubix.Editor` for writers. Check permissions on the server before saving.

```tsx
import { useState } from "react";

const initial = qubix.validateConfig({
  blocks: [qubix.createBlock("hero")],
});

export default function App() {
  const [page, setPage] = useState(initial.success ? initial.data : undefined);
  if (!page) return null;
  return (
    <qubix.Page config={page} onChange={setPage}>
      <qubix.Editor />
    </qubix.Page>
  );
}
```

An empty page is `{ blocks: [] }`. See [Page config JSON](/guides/page-config).

`@qubix-editor/editor/runtime` injects built-in Box CSS. Opening `qubix.Editor` loads overlay styles. The package supplies those styles. See [Editor CSS](/installation/editor-css).

See [Editor runtime](/guides/editor-runtime).

### Renderer

Published pages use the same runtime. Pass the same validated `page` config. Omit `onChange` and the editor.

```tsx
<qubix.Page config={page} />
```

Public routes that need `actions` or a standalone renderer can use `createRendererFromCatalog`. See [Page runtime](/guides/page-runtime).

The [quick start](/overview/getting-started) includes install, built-in blocks and a working first page.

## Optional next

- [Collaboration](/guides/collaboration) — several people edit one paragraph and see each other’s cursors.
- [Voice chat](/guides/collaboration#voice-chat) — talk to teammates without leaving the editor.
- [Edit through MCP](/guides/mcp) — an agent joins the room and changes the live page from chat.
- [Server-side automation](/guides/server-automation) — update the same page JSON in Node.js.
