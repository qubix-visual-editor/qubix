---
description: Add a visual editor to a React page, define editable blocks and publish the result as JSON with Qubix.
---

# Introduction

Qubix lets people edit a live React page in place. You choose which components they can use, which fields they can change and where to save their work.

<div class="intro-actions">

[Quick start →](/overview/getting-started) [Explore the API](/api/runtime) [Edit through MCP](/guides/mcp)

</div>

## How it works

Imagine a travel page with a headline, a photo and a booking form. A writer can change the headline or move the photo without touching the form logic.

1. **Define the blocks.** Your [catalog](/guides/catalog) lists the block types and the fields a writer can edit. In a React-only app, `defineBlock` from `/runtime` also takes the component. If the same JSON is updated on the server, keep definitions in `/catalog` and attach components later.
2. **Store the page.** The [page config](/guides/page-config) keeps the block order, content and layout in JSON. Your app decides when to save or publish it.
3. **Render the result.** The [page runtime](/guides/page-runtime) renders the same components for readers and writers. The editor loads when a writer opens it.

## Add the editor

Once you have a catalog, create a runtime outside your component. Pass the current page and its state setter to the runtime. In this example, only writers see the editor launcher.

```tsx
import { createQubix } from "@qubix-editor/editor/runtime";

const qubix = createQubix({ catalog });

<qubix.Page config={page} onChange={canEdit ? setPage : undefined}>
  {canEdit && <qubix.Editor />}
</qubix.Page>
```

The [quick start](/overview/getting-started) includes the imports, a working catalog and a first page. Check permissions on the server before saving changes.

## Edit together or through an agent

With [collaboration](/guides/collaboration) enabled, several people can edit one paragraph and see each other’s cursors. The same room can also accept an [MCP agent](/guides/mcp). Copy the room link into the agent chat, ask for a change and watch the open editor update.

## Where to go next

- [Build a custom block](/guides/catalog) and choose a React-only or split catalog.
- [Try collaboration](/guides/collaboration) and watch two people edit one paragraph.
- [Edit through MCP](/guides/mcp) and let an agent change the live page from chat.
- [Automate updates](/guides/server-automation) with the same page JSON in Node.js.
- [Follow the learning path](/overview/learning-path) for a guided tour of the SDK.
