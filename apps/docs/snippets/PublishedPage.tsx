import { builtInCatalog, createRendererFromCatalog } from "@qubix-editor/react/runtime";

const { validateConfig, renderPage } = createRendererFromCatalog({
  catalog: builtInCatalog,
});

export default function PublishedPage() {
  const result = validateConfig({
    blocks: [{ id: "welcome", type: "text", props: { text: "Hello!" }, layout: {} }],
  });

  if (!result.success) return <p>Page unavailable</p>;

  return renderPage(result.data);
}
