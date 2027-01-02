---
description: Render one Qubix page document in React, Vue, Angular or Svelte on the server and in the browser. Enable visual editing for authors.
---

# Qubix for React, Vue, Angular and Svelte

Qubix stores a page as JSON. **Render it on the server or in the browser** with your framework’s own components. **Editing runs in the browser** and loads on demand for authors.

<div class="intro-actions">

[Quick start →](/overview/getting-started) [Frameworks & SSR](/guides/frameworks)

</div>

## Try the editor

<!--@include: @/snippets/framework-demos.md-->

## One document, three renderers

A page saved in Vue can open in Angular or React. The JSON contains block types, content and layout. Each app registers a native component for every type it uses. Box, Text, RichText and Image come with all four adapters.

`qubix` is a local variable. You create it with `createQubix({ catalog: builtInCatalog })`. The catalog supplies the components. The document below supplies the text “Hello!”. Replace the object passed to `validateConfig` with your saved JSON.

<!--@include: @/snippets/published-page.md-->

For a public route in any of the three frameworks, you can also [call `renderPage` directly](/guides/page-runtime#basic-usage) with `createRendererFromCatalog`.

The renderer produces HTML without the inspector or editing toolbar. After hydration, the browser measures the container and handles links, actions and modals. Vue, Angular and Svelte sites do not need to install React.

## Enable editing for authors

Keep the runtime above. Start `draft` with `page` using React `useState`, Vue `shallowRef`, Angular `signal` or Svelte `$state.raw`. In Vue, take `Editor` from `qubix`. In Angular, add `QubixEditor` from the same runtime import to the component imports. See [the complete setup](/overview/getting-started#minimal-working-example). Your app supplies `save` and `publish` and checks permissions on the server.

::: code-group

```tsx [React]
<qubix.Page config={draft} onChange={setDraft}>
  {canEdit && <qubix.Editor onSave={save} onPublish={publish} />}
</qubix.Page>
```

```vue [Vue]
<Page v-model:config="draft">
  <Editor v-if="canEdit" :on-save="save" :on-publish="publish" />
</Page>
```

```svelte [Svelte]
<qubix.Page config={draft} onChange={(page) => (draft = page)}>
  {#if canEdit}<qubix.Editor onSave={save} onPublish={publish} />{/if}
</qubix.Page>
```

```html [Angular]
<qubix-page [runtime]="qubix" [config]="draft()" (configChange)="draft.set($event)">
  @if (canEdit) {
    <qubix-editor-controls [onSave]="save" [onPublish]="publish" />
  }
</qubix-page>
```

:::

## Where each part runs

| Task | Server | Browser |
| --- | --- | --- |
| Validate or update page JSON with `@qubix-editor/core` | Yes | Yes |
| Render the published page with native blocks | HTML via SSR | Client render or hydration |
| Measure the container, open a dialog or run an action | — | Yes |
| Select, drag, edit rich text and undo changes | — | On demand |

Start with [installation and a working page](/overview/getting-started). For server rendering, see [SSR setup and CSS handling](/guides/frameworks#server-rendering). Existing React projects can keep `@qubix-editor/editor/*` imports.

## Optional next

- [Collaboration](/guides/collaboration) — several people edit one paragraph and see each other’s cursors.
- [Voice chat](/guides/collaboration#voice-chat) — talk to teammates without leaving the editor.
- [Edit through MCP](/guides/mcp) — an agent joins the room and changes the live page from chat.
- [Server-side automation](/guides/server-automation) — update the same page JSON in Node.js.
