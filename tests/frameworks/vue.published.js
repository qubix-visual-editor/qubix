import { createApp } from "vue";

import { builtInCatalog, createRendererFromCatalog } from "@qubix-editor/vue/renderer";

const renderer = createRendererFromCatalog({ catalog: builtInCatalog });
const result = renderer.validateConfig({
  blocks: [{ id: "title", type: "text", props: { text: "Published page" }, layout: {} }],
});

if (!result.success) throw result.error;

createApp({ render: () => renderer.renderPage(result.data) }).mount("main");
