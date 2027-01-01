# @qubix-editor/angular

Standalone Angular 20.3 page, blocks, root directive and lazy editor controls.

For a public page, import `createRendererFromCatalog` and `builtInCatalog` from `@qubix-editor/angular/renderer`. Call `validateConfig` on saved JSON. On success, `renderPage(result.data)` returns a component and inputs for `NgComponentOutlet`. See the [published page example](https://docs.qubix-editor.dev/guides/page-runtime.html#basic-usage).

See the [framework guide](https://docs.qubix-editor.dev/guides/frameworks) for usage and examples.
