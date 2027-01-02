import { builtInCatalog, createRendererFromCatalog } from "@qubix-editor/svelte/renderer";

const renderer = createRendererFromCatalog({ catalog: builtInCatalog });
const result = renderer.validateConfig({
  blocks: [{ id: "title", type: "text", props: { text: "Published page" }, layout: {} }],
});

if (!result.success) throw result.error;

export const published = renderer.renderPage(result.data);
