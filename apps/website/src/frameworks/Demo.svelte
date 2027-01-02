<script lang="ts">
  import { builtInCatalog, createQubix } from "@qubix-editor/svelte/runtime";
  import type { PageConfig } from "@qubix-editor/svelte/validation";
  import { collaboration, initialPage, uploadFile } from "./shared";

  const { Page, Editor } = createQubix({ catalog: builtInCatalog });
  let config = $state.raw<PageConfig>(initialPage);
</script>

<Page {config} onChange={(page) => (config = page)}>
  <Editor {collaboration} {uploadFile} />
</Page>
