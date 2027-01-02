<script>
  import {
    createQubix,
    defineBlock,
    builtInCatalog,
    mergeQubixNodeCatalogs,
  } from "@qubix-editor/svelte/runtime";
  import { field } from "@qubix-editor/svelte/schema";
  import { documentFor, actions, persistence } from "./page.js";
  import Hero from "./Hero.svelte";
  import Modal from "./Modal.svelte";

  const hero = defineBlock({
    type: "hero",
    name: "Hero",
    props: { title: field.text({ label: "Title", default: "Open" }) },
    component: Hero,
  });
  const runtime = createQubix({
    catalog: mergeQubixNodeCatalogs(builtInCatalog, [hero]),
    modalComponent: Modal,
  });
  let config = $state.raw(documentFor(runtime));
</script>

<runtime.Page {config} {actions} onChange={(page) => (config = page)}>
  <runtime.Editor {...persistence} />
</runtime.Page>
