# Sandbox walkthrough

The sandbox app (`apps/sandbox`) is the minimal reference integration for `@qubix-editor/editor`.

## What it demonstrates

- Vite + React + CSS custom blocks
- Core catalog wired with `withCatalogComponents`
- Custom section blocks on the React-only path: `/runtime` `defineBlock` with `component`
- Text and RichText extended with `withCatalogProps`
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

Follow [Enable collaboration](/guides/collaboration) for the video and the two-tab walkthrough. With no hosted endpoint or local server, the sandbox runs standalone. A hosted endpoint takes priority over the local server.

### React integration

In `src/App.tsx`, the sandbox loads [`@qubix-editor/realtime-client`](/api/realtime-client#load-the-client-on-demand) with `React.lazy`. The shared `DemoPage` forwards the callback to `qubix.Editor`. The sandbox uses one room for its single page.

```tsx
<qubix.Editor
  collaboration={Collaboration
    ? (api) => (
        <Suspense fallback={null}>
          <Collaboration api={api} room="/" endpoint={endpoint} />
        </Suspense>
      )
    : undefined}
  draggable
/>
```

For a standalone example with imports and page state, see [Realtime client](/api/realtime-client#react-example).

### Local server

With access to the private server repository, run these commands from the Qubix root using Node.js 22.13+:

```bash
git submodule update --init apps/realtime-server
yarn install --frozen-lockfile
```

Set `COLLAB_DEV_ORIGINS=http://localhost:5174` in `apps/realtime-server/.env`. Leave `VITE_COLLAB_ENDPOINT` unset or set it to `/collaboration`. Run `yarn sandbox` to start the server and the Vite proxy. To override the default proxy target, set `COLLAB_PROXY_TARGET=http://127.0.0.1:1234` in `apps/sandbox/.env.development.local` with the appropriate port.

Open the editor in two windows, enter the local development token and click **Войти**. Double-click the headline in one window and type. The other window should show your edits.

## File map

| File | Role |
| --- | --- |
| `src/main.tsx` | Entry |
| `src/App.tsx` | Locale, public renderer and on-demand editor loader |
| `src/editorOptions.ts` | Templates loaded on activation |
| `src/SandboxModalHost.tsx` | Example `renderModal` dialog |
| `src/features/customBlocks/index.ts` | Re-exports the assembled catalog |
| `src/features/customBlocks/catalog.ts` | Binds built-in components and catalog groups |
| `src/features/customBlocks/customBlocks.catalog.tsx` | React-only custom block definitions |
| `src/features/customBlocks/demoPageConfig.ts` | Seed page JSON |
| `src/features/customBlocks/Orbit.tsx` | Editable cover and destination |
| `src/features/customBlocks/Flights.tsx` | Filterable flight schedule |
| `src/features/customBlocks/Quiz.tsx` | Interactive quiz |
| `src/features/customBlocks/textCatalogOverride.ts` | Data-only Text / RichText `variant` fields |

## Integration flow

`App.tsx` calls `createQubix` with the grouped catalog, action names, `SandboxModalHost` and a lazy options loader. Select **Открыть редактор** to open the editor. The shared `DemoPage` owns the published JSON, restores a validated local draft and passes callbacks to `qubix.Editor`. Publishing updates this browser only. The demo uses temporary object URLs for uploads. Return durable URLs in production.

## Catalog assembly

Sandbox does not run server Core, so custom blocks use the React-only `/runtime` catalog. Built-in Text and RichText still start from the shared data catalog: `textCatalogOverride.ts` adds `variant` with `withCatalogProps`, then `catalog.ts` attaches components.

```tsx
const basicDefinitions = withCatalogProps(coreQubixNodesCatalog, {
  text: { variant: appTypographyVariantField },
  richText: { variant: appTypographyVariantField },
});
const basicCatalog = withCatalogComponents(basicDefinitions, {
  box: Box, text: Text, richText: RichText, image: Image,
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
