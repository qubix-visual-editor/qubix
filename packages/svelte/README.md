# @qubix-editor/svelte

Use native Svelte 5 components to render Qubix JSON. The browser loads the editing overlay when an author opens the editor.

```svelte
<script lang="ts">
  import { builtInCatalog, createQubix } from "@qubix-editor/svelte/runtime";
  import type { PageConfig } from "@qubix-editor/svelte/validation";

  const { Page, Editor, validateConfig } = createQubix({ catalog: builtInCatalog });
  const result = validateConfig({ blocks: [] });
  if (!result.success) throw result.error;
  let config = $state.raw<PageConfig>(result.data);
</script>

<Page {config} onChange={(page) => (config = page)}>
  <Editor />
</Page>
```

For public SvelteKit routes, import `createRendererFromCatalog` and `builtInCatalog` from `@qubix-editor/svelte/renderer`. Validate the JSON before calling `renderPage(result.data)`. Render the returned pair with `<page.component {...page.props} />`. Keep the initial JSON and block IDs identical on the server and client.

Custom blocks receive DOM-ready `rootProps`, an optional `children` array and a `renderChildren` snippet. Use `{@render renderChildren()}` for nested content. Import `RenderBlockChildren` from `@qubix-editor/svelte/integration` to control drop cells.

See the [framework guide](https://docs.qubix-editor.dev/guides/frameworks) for SSR, custom blocks and editor callbacks.
