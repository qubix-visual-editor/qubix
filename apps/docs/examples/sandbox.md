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

With access to both private repositories, run `git submodule update --init --recursive` and `yarn install` before starting the sandbox. Use Node.js 22.13+ for the local server. On a fresh checkout, set these local values (keep any existing configuration):

| Local file | Settings |
| --- | --- |
| `apps/sandbox/.env` | `VITE_COLLAB_ROOM=sandbox` and `VITE_COLLAB_ENDPOINT=/collaboration` on separate lines |
| `apps/sandbox/.env.development` | `COLLAB_PROXY_TARGET=http://127.0.0.1:1234` |
| `apps/realtime-server/.env` | `COLLAB_DEV_ORIGINS=http://localhost:5174` |

Run `yarn sandbox`. Open `http://localhost:5174` in two windows. In each window, open the editor, enter `develop_token` and click **Войти**. Edit the same rich text block in both windows to see the other cursor. The sandbox adds `-orbita` to the configured room name.

The sandbox reads `VITE_COLLAB_ENDPOINT` and `VITE_COLLAB_ROOM` from `apps/sandbox/.env`. The development proxy target is in `apps/sandbox/.env.development`. The server reads allowed development origins from `apps/realtime-server/.env`.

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
