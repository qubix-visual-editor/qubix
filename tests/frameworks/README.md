# React, Vue and Angular integration tests

Run from the repository root with Node 22.13 or newer in the Node 22 line, Yarn Classic, npm and Google Chrome.

```sh
yarn test:frameworks
```

Turbo builds the React, Vue and Angular packages and their workspace dependencies. The runner packs the local artifacts and installs them in temporary React, Vue and Angular projects. It needs npm registry access. It renders public pages on the server with Vite SSR for React and Vue and with Angular Platform Server. These checks cover HTML generation, not hydration. For Vue and Angular it also checks dependency trees, TypeScript signatures and static Vite imports, then drives Chrome against local production builds. Angular uses its JIT compiler in this fixture. The Angular library itself is compiled with ngc in partial compilation mode.

The same page travels from Vue to Angular through the publication callback. The checks cover custom blocks, responsive layout, modal links and actions, Tiptap, save, publish, drag and drop, undo, redo and reopening the editor. The callbacks store snapshots in the test window. No external publication or collaboration server is involved.
