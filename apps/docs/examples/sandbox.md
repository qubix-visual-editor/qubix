# Sandbox walkthrough

The sandbox app (`apps/sandbox`) is the minimal reference integration for `@qubix-editor/editor`.

## What it demonstrates

- Vite + React + CSS custom blocks
- Core catalog wired with `withCatalogComponents`
- Custom section blocks via `defineBlock`, `defineCatalog`
- Grouped catalog (Basic + Custom)
- Demo page config built with `createQubixNodeFactory`
- Modal host for user-created dialogs via `renderModal`
- On-page editor that writes JSON owned by the host
- Image upload through `uploadFile`
- Russian editor chrome via `@qubix-editor/locale` (`setLocale("ru")`)

## Run locally

From the monorepo root:

```bash
yarn sandbox
```

## Check the public page

Open `http://localhost:5174/?preview` to see the published Orbita page without a launcher. Open `http://localhost:5174/` to see the same page with the launcher. In the Network tab, check that the browser requests `AttachedEditor` and `editorOptions` only when you open the editor. The preview query is a demo switch. The host application controls editing permissions.

## Try collaboration

The sandbox includes the client. Without an endpoint or a local server, it runs standalone.

### Hosted server

Set the endpoint in `apps/sandbox/.env.local` and restart `yarn sandbox`. For example:

```dotenv
VITE_COLLAB_ENDPOINT=https://realtime.qubix-editor.dev
```

The project must allow your origin (usually `http://localhost:5174`). Open the editor in two windows and enter your project token in each. Both windows use room `/`. Keep the token out of Vite environment variables. A hosted endpoint takes priority over the local server.

### Local server

With access to the private server repository, run these commands from the Qubix root using Node.js 22.13+:

```bash
git submodule update --init apps/realtime-server
yarn install --frozen-lockfile
```

Set `COLLAB_DEV_ORIGINS=http://localhost:5174` in `apps/realtime-server/.env`. Leave `VITE_COLLAB_ENDPOINT` unset or set it to `/collaboration`. Run `yarn sandbox` to start the server and the Vite proxy. To override the default proxy target, set `COLLAB_PROXY_TARGET=http://127.0.0.1:1234` in `apps/sandbox/.env.development.local` with the appropriate port.

Open the editor in two windows, enter the local development token and click **Войти**. Edit the same rich text block to see the other cursor.

## File map

| File | Role |
| --- | --- |
| `src/main.tsx` | Entry |
| `src/App.tsx` | Locale, public renderer and on-demand editor loader |
| `src/editorOptions.ts` | Templates loaded on activation |
| `src/SandboxModalHost.tsx` | Example `renderModal` dialog |
| `src/features/customBlocks/index.ts` | Assembles catalog groups + typed union |
| `src/features/customBlocks/customBlocks.catalog.tsx` | Custom block definitions |
| `src/features/customBlocks/demoPageConfig.ts` | Seed page JSON |
| `src/features/customBlocks/Orbit.tsx` | Cover and wrappers for Flights and Quiz |
| `src/features/customBlocks/textCatalogOverride.ts` | Extended Text props |

## Integration flow

`App.tsx` calls `createQubix` with the grouped catalog, action names, `SandboxModalHost` and a lazy options loader. Select **Открыть редактор** to open the editor. The shared `DemoPage` owns the published JSON, restores a validated local draft and passes callbacks to `qubix.Editor`. Publishing updates this browser only. The demo uses temporary object URLs for uploads. Return durable URLs in production.

## Catalog assembly

```tsx
const basicCatalog = withCatalogComponents(coreQubixNodesCatalog, {
  box: Box, text: Text, richText: RichText, image: Image,
}, {
  text: { props: appTextCatalogProps },
  richText: { props: appRichTextCatalogProps },
});

export const appQubixNodesCatalogGroups = [
  { title: "Basic", catalog: basicCatalog },
  { title: "Custom", catalog: customQubixNodesCatalog },
];
```

Typography variants (`heading` / `body` / `caption`) come from [`textCatalogOverride.ts`](https://github.com/qubix-visual-editor/qubix/blob/HEAD/apps/sandbox/src/features/customBlocks/textCatalogOverride.ts). Details: [Built-in components — Style](/guides/built-in-components#style).

## Custom blocks to study

| Block | Highlights |
| --- | --- |
| `orbitHero` | Cover, editable headline, destination, description and poster |
| `orbitFlights` | Filterable flight schedule and expandable route details |
| `orbitQuiz` | Three questions, a recommendation and a restart button |

## Next steps

- [Getting Started](/overview/getting-started) — reproduce this setup in your app
- [Locales](/guides/locales) — switch editor language
- [Catalog & custom blocks](/guides/catalog) — define blocks
- [Recipes](/examples/recipes) — focused patterns from sandbox blocks
