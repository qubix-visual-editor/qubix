---
title: Edit through MCP
description: Let an MCP agent join a Qubix collaboration room, read the page and apply live edits while you watch the editor.
---

<script setup>
import mcpVideo from "../../website/src/assets/demos/07-mcp.mp4";
</script>

# Edit a page through MCP

An MCP agent can join the same [collaboration room](/guides/collaboration) as your editor. Connect the local MCP server, copy the room link, paste it into the agent chat and ask for a change. On connect, the server sends editing instructions: available tools, the page config shape, and how to write device tuples. The agent reads the page and the block catalog, then applies the edit. The open editor shows the result as it happens.

<video class="collaboration-demo" :src="mcpVideo" controls playsinline muted preload="metadata" aria-label="An agent translating the first block and adding a note on a Qubix page">
  <a :href="mcpVideo">Watch the MCP demo</a>
</video>

In the demo, the editor is already in a room. The chat receives the room link and this request: “Translate the text in the first block. Then add a short note below it so the change is visible on the page.” The heading switches to English and a short note appears under it.

## What you need

1. A page with the editor and [collaboration](/guides/collaboration) enabled. The first person who joins creates the room.
2. A local MCP server from `@qubix-editor/mcp`. It talks to the same realtime endpoint as the editor.
3. Node.js 22.13 or later for that server.
4. A project token. Keep it in the MCP client configuration. It can edit every room in the project, so keep it out of prompts and room links.

The MCP server does not save or publish the page. Your app still owns persistence. Agents join the document room only: they do not request a LiveKit token, publish `voiceId` or appear in the voice session.

## Connect the MCP server

Add the server to Claude Desktop, Cursor or another stdio MCP client. Put the project token in the client configuration.

```json
{
  "mcpServers": {
    "qubix": {
      "command": "npx",
      "args": ["-y", "@qubix-editor/mcp"],
      "env": {
        "QUBIX_ENDPOINT": "https://realtime.example.com",
        "QUBIX_TOKEN": "<project token>"
      }
    }
  }
}
```

`QUBIX_ENDPOINT` is the realtime server address. The room link supplies the site origin and the exact room name. The MCP server contacts only the configured endpoint.

::: details Build from this repository
From the monorepo, build the package and point the client at the built file. Use an absolute path.

```bash
yarn workspace @qubix-editor/mcp build
```

```json
{
  "mcpServers": {
    "qubix": {
      "command": "node",
      "args": ["/path/to/qubix/packages/mcp/dist/index.js"],
      "env": {
        "QUBIX_ENDPOINT": "https://realtime.example.com",
        "QUBIX_TOKEN": "<project token>"
      }
    }
  }
}
```

A local tarball can also run as `npx --no-install qubix-mcp`.
:::

## Try it

1. Connect the MCP server in your client, then restart the client if it asks.
2. Open the page, start the editor and join collaboration.
3. Click **Copy room link**.
4. In the agent chat, paste the link and the change you want. For example: “Join https://example.com/editor?room=travel%2Fhome and add a heading below the cover.”
5. Watch the editor. The agent appears as a participant, highlights the blocks it touches and writes the change.
6. **Save before the last participant leaves.** Leaving an empty room on purpose removes its contents immediately. If the last participant disconnects unexpectedly, the room stays for 30 seconds by default. Restarting the server clears rooms.

If the room or its catalog is missing, open an updated editor to start a new session. Save existing work before you leave an older room.

## What the agent can do

The agent works on one room at a time. It can read the page, inspect available blocks and apply a batch of edits. It cannot replace the whole document, apply a page template, publish, save, undo or redo.

| Goal | Tools |
| --- | --- |
| Join, inspect or leave the room | `join_room`, `get_room`, `leave_room` |
| Read the page or one block | `get_page`, `get_block` |
| See which blocks exist and how they work | `list_components`, `get_component` |
| Discover layout fields and section templates | `get_layout_schema`, `list_templates` |
| Show collaborators which blocks it is working on | `select_blocks` |
| Change the page | `apply_changes` |
| Type into a Rich Text block | `type_text`, `stop_typing` |
| Check whether the browser accepted the result | `get_validation_errors` |

`select_blocks` highlights up to 100 existing block IDs. Pass `{"ids":[]}` to clear the highlight. The selection stays until the agent replaces it, clears it, the blocks are deleted or the agent disconnects. A successful `apply_changes` batch replaces that selection with a short highlight. Selection uses presence. It does not change the document or other people’s selections.

This batch inserts a Box, puts Text inside it and sets padding. The local name `section` becomes the new block ID inside the same batch. Later requests should use the IDs returned by the tool.

```json
{
  "operations": [
    { "op": "insert", "type": "box", "ref": "section" },
    { "op": "insert", "type": "text", "inside": "$section", "props": { "text": "Plans" } },
    { "op": "patch", "id": "$section", "changes": { "layout": { "paddingTop": ["32px", "16px"] } } }
  ]
}
```

Use `after` to place a block next to a sibling and `inside` to place it in a container. Device arrays are `[]`, a shared `[value]`, or `[desktopValue, mobileValue]`. `list_components`, `get_component` and `get_layout_schema` return this contract as `devices`. The agent can rebuild the tree by removing and inserting blocks.

## Describe your blocks for the agent

The editor already has `name` and `description` for people. Add the optional `ai` property on `defineBlock` when the agent needs a clearer explanation of how a block fits the page. Both the data catalog and the React runtime accept the same metadata.

```ts
defineBlock({
  type: "cover",
  name: "Cover",
  description: "Page cover",
  props: {
    title: field.text({ label: "Title", default: "Welcome" }),
  },
  ai: {
    description: "Opening section with a headline over a fixed background",
    usage: "Place above the main content.",
    capabilities: ["Editable headline"],
    guidelines: ["Use a short phrase that fits on one line."],
    fields: { title: "Main headline, displayed as an h1." },
  },
})
```

This example uses `defineBlock` from `@qubix-editor/editor/catalog`. With `@qubix-editor/editor/runtime`, also provide your React `component`. TypeScript checks the keys in `ai.fields` against `props`.

`list_components` returns a short summary and prefers `ai.description` when it is present. `get_component` also returns guidelines, field notes, editor control types and accepted file types for URL fields. Both tools derive `supports.children`, `supports.responsiveProps` and `supports.typeText` from the catalog. `getMetadata` stores the device-tuple contract with the catalog snapshot: slots are `desktop` then `mobile`. Older rooms without that field still get the same contract from the MCP tools. Author guidance is informational. It cannot grant extra tools or change validation.

People in the room can read these hints. Keep secrets out of the catalog. The editor stores the metadata when the room is created. Save your changes and start a new room to pick up updated descriptions, including the device-tuple contract.

## Live typing

Pass a Rich Text block ID from `get_page` to `type_text`.

```json
{ "id": "block-id", "text": "The next chapter begins here.", "position": "newParagraph", "speed": 80 }
```

- **Position.** The default `newParagraph` adds a paragraph. Use `end` to continue the last paragraph or heading, or `start` to prepend one line. Each newline creates a paragraph.
- **Text.** The tool inserts literal text and keeps existing formatting. Use `apply_changes` when you need HTML.
- **In the browser.** The agent highlights the block and sends four characters at a time. The caret appears in the active rich text editor. Speed is 20–200 characters per second, default 80.
- **Without a browser.** The agent inserts the remaining text immediately.
- **If typing stops.** Core checks a preview before streaming. Each chunk then syncs through Yjs. A concurrent `stop_typing` call or MCP cancellation keeps the text already sent. Read the block before continuing. Keep passages short enough for the client request timeout.

## If a change is rejected

The browser stores a versioned catalog in the Yjs map `__meta`. The Node client rebuilds portable rules from that snapshot. Keep clients on the same catalog version for the life of a room.

- **Agent-side error.** A rejected local batch leaves the shared document unchanged. A successful write uses normal Yjs merging and can overwrite an edit to the same field. If the acknowledgement is uncertain, read the page before you retry an insertion.
- **Browser validation.** When the browser rejects a readable update, it stays connected, pauses normal editing and sends the validation details through presence. Inspect `get_validation_errors`, read the affected block again and correct it. Users can also edit the affected block properties as JSON. Full validation must pass before normal editing and saving resume.
- **No open browser.** There is no full validation result. The document may still need a correction when someone returns. Dynamic behavior and custom checks can differ from the browser.

## Related

- [Enable collaboration](/guides/collaboration) — join a room and copy the link
- [Realtime client](/api/realtime-client) — `Collaboration` component
- [Catalog & custom blocks](/guides/catalog) — define the blocks the agent can use
- [Server-side automation](/guides/server-automation) — update page JSON in Node.js without a live room
