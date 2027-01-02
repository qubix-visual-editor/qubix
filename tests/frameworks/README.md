# React, Vue, Angular and Svelte integration tests

Run from the repository root with Node 22.13 or newer in the Node 22 line, Yarn Classic, npm and Google Chrome.

```sh
yarn test:frameworks
```

Turbo builds the React, Vue, Angular and Svelte packages and their workspace dependencies. The runner packs the local artifacts and installs them in temporary React, Vue, Angular and Svelte projects. It needs npm registry access. It renders public pages on the server with Vite SSR for React, Vue and Svelte and with Angular Platform Server. Svelte also checks hydration in Chrome and prerenders a generated CLI block with SvelteKit. For Vue, Angular and Svelte it also checks dependency trees, TypeScript signatures and static Vite imports, then drives Chrome against local production builds. Angular uses its JIT compiler in this fixture. The Angular library itself is compiled with ngc in partial compilation mode.

The same page travels from Vue through Svelte to Angular through the publication callback. The checks cover custom blocks, responsive layout, modal links and actions, Tiptap, save, publish, drag and drop, undo, redo and reopening the editor. The callbacks store snapshots in the test window. No external publication or collaboration server is involved.
