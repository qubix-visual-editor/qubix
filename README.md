# Qubix

**A visual editor for React, Vue, Angular and Svelte with real-time collaboration.** Turn your components into editable blocks. Writers can drag sections into place and edit the same paragraph together. Your app controls access, saves the page as JSON and renders the published version.

[Try the editor](https://qubix-editor.dev/) · [Quick start](https://docs.qubix-editor.dev/overview/getting-started.html) · [Watch collaboration](https://qubix-editor.dev/#collaboration) · [Edit through MCP](https://docs.qubix-editor.dev/guides/mcp.html) · [Self-host the server](./apps/self-hosted/README.md) · [API reference](https://docs.qubix-editor.dev/api/runtime.html) · [npm](https://www.npmjs.com/package/@qubix-editor/editor)

![Planet Qubix — an astronaut watches blocks orbit a cubic planet](./packages/brand/assets/planet-qubix.svg)

<p align="center">
  <img src="./.github/assets/03-drag-and-drop.gif" width="720" alt="Dragging a block from the Qubix catalog onto the page. The surrounding blocks move to preview where it will land." />
</p>

## Try the same page in three frameworks

[React](https://qubix-editor.dev/react/) · [Vue](https://qubix-editor.dev/vue/) · [Angular](https://qubix-editor.dev/angular/) · [Svelte](https://qubix-editor.dev/svelte/)

Open two demos and launch the editor in both. Change the rich text in one tab and watch it update in the other. The three demos share a public room when configured. The page resets after the last participant leaves. Use sample content only.

| Host | Import `createQubix` and `builtInCatalog` from | Demo source |
| --- | --- | --- |
| React | `@qubix-editor/react/runtime` | [React](apps/website/src/frameworks/react.tsx) |
| Vue | `@qubix-editor/vue/runtime` | [Vue](apps/website/src/frameworks/vue.ts) |
| Svelte | `@qubix-editor/svelte/runtime` | [Svelte](apps/website/src/frameworks/Demo.svelte) |
| Angular | `@qubix-editor/angular/runtime` | [Angular](apps/website/src/frameworks/angular.ts) |

`const qubix = createQubix({ catalog: builtInCatalog })` registers Box, Text, RichText and Image. Render the same JSON with your framework’s page component, including during SSR. Mount the editor in the browser for authors. Vue, Angular and Svelte load the editor as a Web Component and require no React packages in your app. Existing `@qubix-editor/editor` imports keep working.

For public routes, `createRendererFromCatalog({ catalog })` returns `validateConfig` and `renderPage`. Import it and `builtInCatalog` from `@qubix-editor/react/runtime`, `@qubix-editor/vue/renderer`, `@qubix-editor/angular/renderer` or `@qubix-editor/svelte/renderer`. The three `/renderer` entries omit the editor launcher and overlay.

See the [framework guide](./apps/docs/guides/frameworks.md), [published page examples](https://docs.qubix-editor.dev/guides/page-runtime.html#basic-usage) and [collaboration setup](./apps/docs/guides/collaboration.md). To scaffold a block, run `npx @qubix-editor/cli create block Hero --framework vue` with `react`, `vue`, `angular` or `svelte`.

### Run the demos locally

With the realtime server workspace available, run `yarn workspace website dev:demo` and visit `http://127.0.0.1:5175/vue/`. Switch frameworks in a second tab. The local Free server allows two participants in one active room. The homepage uses a separate room.

For a website build, set the GitHub Actions variable `VITE_FRAMEWORKS_TOKEN` to a public demo token restricted to the `frameworks` room and the website origin. Set `VITE_COLLAB_ENDPOINT` for a custom server. Never embed an admin key. Without the token the demos work locally in each tab. To test a running local demo, use `QUBIX_DEMO_URL=http://127.0.0.1:5175 yarn test:frameworks`.

## Quick start for React

In a React 18+ application, install the editor and Zod.

```bash
npm install @qubix-editor/editor zod
```

The standalone editor works without a project token, license key or collaboration server.

For shared editing, add [`@qubix-editor/realtime-client`](./packages/realtime-client) to your app in this monorepo. The client is a private Yarn workspace. The [sandbox](#try-collaboration-in-two-tabs) already includes it. For standalone editing, omit the client import and the `collaboration` prop.

### Enable visual editing and collaboration

Use the same page ID for loading the document and joining its room. Here, `usePage` is your application's hook for loading, updating and saving the page. The [complete React example](./apps/docs/snippets/CollaborativePage.tsx) uses local state so you can try it without a CMS.

```tsx
import { createQubix } from "@qubix-editor/editor/runtime";
import { Collaboration } from "@qubix-editor/realtime-client";

const qubix = createQubix({ catalogGroups, renderModal });

function HomePage({ canEdit }: { canEdit: boolean }) {
  const pageId = "home";
  const { page, update, save, publish, uploadFile } = usePage(pageId);

  return (
    <qubix.Page config={page} onChange={canEdit ? update : undefined}>
      {canEdit && (
        <qubix.Editor
          onSave={save}
          onPublish={publish}
          uploadFile={uploadFile}
          collaboration={(api) => (
            <Collaboration api={api} room={pageId} />
          )}
        />
      )}
    </qubix.Page>
  );
}
```

The editor supplies `api`. Everyone in the same project and room sees the shared edits. The client connects to `/realtime` on your site by default. Pass `endpoint` for a separate server. Check write permissions on your server and keep saving and publishing in your app.

[Client props and lazy loading](./apps/docs/api/realtime-client.md) · [React integration](./apps/docs/guides/editor-runtime.md) · [Custom blocks](./apps/docs/guides/catalog.md)

## Self-host collaboration

Run the collaboration server alongside your app with Docker Compose on Linux AMD64 or ARM64. Free supports one room with two people. A Pro key enables configurable limits and optional LiveKit voice. Your app keeps responsibility for saving documents.

1. Download the server ZIP and `SHA256SUMS` from the same [Qubix Server release](https://github.com/qubix-visual-editor/qubix/releases). The ZIP includes the configuration. Docker Compose downloads the [prebuilt server image](https://github.com/orgs/qubix-visual-editor/packages/container/package/qubix-server) automatically.
2. Follow the [setup guide](./apps/self-hosted/README.md) to create a private `.env` and start the server on `127.0.0.1:1234`.
3. Issue a project token for your editor’s origin. Enter that token in the editor. Keep the admin and metrics keys on the server.

[Deployment options](./apps/self-hosted/configuration.md) · [Admin API](./apps/self-hosted/admin-api.md) · [Self-hosted docs](https://docs.qubix-editor.dev/self-hosted/setup.html)

## Try collaboration in two tabs

Open the [Qubix demo](https://qubix-editor.dev/) in two tabs and select **Edit together** in each. The site supplies the demo token automatically. Everyone in the public room can see your edits, so use sample content.

### Run the sandbox with your own project

Use Node.js 22.13+ and Yarn Classic. For a hosted server, you need a project token and an allowed origin such as `http://localhost:5174`.

1. Run `yarn install --frozen-lockfile` from the repository root.
2. Set the server address in `apps/sandbox/.env.local`.

   ```dotenv
   VITE_COLLAB_ENDPOINT=https://realtime.qubix-editor.dev
   ```

3. Run `yarn sandbox` and open [the sandbox](http://localhost:5174/) in two tabs.
4. In each tab, select **Открыть редактор** (Open editor), enter your project token and click **Войти** (Join). Change the headline in one tab and watch it update in the other.

The sandbox uses room `/`. Enter the token in the editor and keep it out of client environment variables. A hosted endpoint takes priority over the [optional local server](./apps/docs/examples/sandbox.md#local-server). Without either server, you can still edit locally.

<p align="center">
  <img src="./.github/assets/05-collaboration.gif" width="720" alt="Two people editing the same paragraph. Named cursors appear while the text changes live." />
</p>

## Voice chat

When the server has LiveKit configured and voice enabled, select **Голосовой чат** (Voice chat) in the sandbox to join with your microphone off. A ring highlights whoever is speaking. Use the microphone to talk or the red phone to hang up and keep editing.

<p align="center">
  <img src="./apps/docs/public/voice-chat.gif" width="720" alt="Joining a voice chat with five teammates in the sandbox. The active speaker changes, then the call ends while the editor stays open." />
</p>

See the [voice chat guide](https://docs.qubix-editor.dev/guides/collaboration.html#voice-chat) for the controls and connection requirements.

## Edit through MCP

An MCP agent can join the same collaboration room as the editor. Connect [`@qubix-editor/mcp`](./packages/mcp) as a local stdio server, copy the room link and ask for a change. The editor shows the result as it happens.

```bash
yarn workspace @qubix-editor/mcp build
```

Point the MCP client at the absolute path to `packages/mcp/dist/index.js`. Set `QUBIX_ENDPOINT` to the realtime server and `QUBIX_TOKEN` to the project token. Keep the token in the client configuration.

| Goal | Tools |
| --- | --- |
| Join, inspect or leave the room | `join_room`, `get_room`, `leave_room` |
| Read the page or one block | `get_page`, `get_block` |
| Inspect blocks, layout fields and templates | `list_components`, `get_component`, `get_layout_schema`, `list_templates` |
| Show which blocks the agent is editing | `select_blocks` |
| Change the page | `apply_changes` |
| Type into a Rich Text block | `type_text`, `stop_typing` |
| Check browser validation | `get_validation_errors` |

Save in the editor before the last participant leaves. Your app still owns persistence.

[MCP setup and recovery](./apps/docs/guides/mcp.md)

## Render a published page

Pass the JSON from your API or CMS to `PublishedPage`. The renderer validates the
page and renders its blocks without loading the editor UI.

```tsx
import { coreQubixNodesCatalog } from "@qubix-editor/editor/catalog";
import { Box, Image, RichText, Text } from "@qubix-editor/editor/integration";
import { createRendererFromCatalog, withCatalogComponents } from "@qubix-editor/editor/runtime";

const catalog = withCatalogComponents(coreQubixNodesCatalog, {
  box: Box,
  text: Text,
  richText: RichText,
  image: Image,
});

const { validateConfig, renderPage } = createRendererFromCatalog({ catalog });

type PageConfig = Parameters<typeof validateConfig>[0];

export function PublishedPage({ config }: { config: PageConfig }) {
  const result = validateConfig(config);
  if (!result.success) return <p>Page unavailable.</p>;

  return renderPage(result.data);
}
```

If you use custom blocks, pass the same catalog you use for editing.
See the [page runtime guide](./apps/docs/guides/page-runtime.md) for actions, modals and provider data.

Share [one catalog](./apps/docs/guides/catalog.md) between Node.js and React. Define fields in `/schema`, extend blocks with `withCatalogProps` from `/catalog`, then attach components with `withCatalogComponents` from `/runtime`.

For server-side updates, [Editor Core](./apps/docs/api/core.md) runs document commands in Node.js without loading React.

## Repository

| Package or app | Purpose |
| --- | --- |
| [`@qubix-editor/react`](./packages/react) | React entry points compatible with the original package |
| [`@qubix-editor/vue`](./packages/vue) | Vue page renderer, blocks and editor controls |
| [`@qubix-editor/svelte`](./packages/svelte) | Svelte 5 page renderer, blocks and editor controls |
| [`@qubix-editor/angular`](./packages/angular) | Angular page renderer, blocks and editor controls |
| [`@qubix-editor/core`](./packages/core) | Shared document, validation, catalog and commands |
| [`@qubix-editor/overlay`](./packages/overlay) | Standalone editor Web Component |
| [`@qubix-editor/editor`](./packages/qubix) | Visual editor, page renderer, block catalog and document core |
| [`@qubix-editor/realtime-client`](./packages/realtime-client) | React component for shared editing, cursors and participants |
| [`@qubix-editor/mcp`](./packages/mcp) | Local MCP server for live edits in a collaboration room |
| [`@qubix-editor/locale`](./packages/locale) | Editor translations |
| [`@qubix-editor/cli`](./packages/cli) | Generate a custom block |
| [Sandbox](./apps/sandbox) | React integration with optional collaboration |
| [Website](./apps/website) | Editable landing page and feature demos |
| [Docs](./apps/docs) | VitePress guides and API reference |

## Development

```bash
yarn install --frozen-lockfile
yarn website   # landing page and editor
yarn sandbox   # example app and editor
yarn docs      # documentation
yarn build     # all workspaces
```

## License

[Elastic License 2.0 (ELv2)](./LICENSE)

ELv2 prohibits offering Qubix to third parties as a hosted or managed service
that gives users access to a substantial set of its features or functionality.
This restriction also applies to the embeddable editor.
