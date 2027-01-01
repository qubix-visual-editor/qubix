import { Box, Text, RichText, Image } from "@qubix-editor/vue/integration";
import { createRendererFromCatalog } from "@qubix-editor/vue/renderer";
import {
  createQubix,
  builtInCatalog,
  defineBlock,
  defineCatalog,
  mergeQubixNodeCatalogs,
  withCatalogComponents,
  coreQubixNodesCatalog,
} from "@qubix-editor/vue/runtime";
import { field } from "@qubix-editor/vue/schema";

const custom = defineCatalog([
  defineBlock({
    type: "hero",
    name: "Hero",
    props: { title: field.text({ label: "Title", default: "Open" }) },
    component: Box,
  }),
]);
const catalog = mergeQubixNodeCatalogs(builtInCatalog, custom);
const runtime = createQubix({ catalog });

runtime.createBlock("hero");

const other = withCatalogComponents(coreQubixNodesCatalog, {
  box: Box,
  text: Text,
  richText: RichText,
  image: Image,
});

createQubix({ catalog: other });
// @ts-expect-error unknown block
runtime.createBlock("oops");
runtime.createBlock("hero", { props: { title: "Hello" } });
// @ts-expect-error title must be a string
runtime.createBlock("hero", { props: { title: 10 } });

const renderer = createRendererFromCatalog({ catalog, mode: "desktop" });
const parsed = renderer.validateConfig({ blocks: [runtime.createBlock("hero")] });

if (parsed.success) {
  renderer.renderPage(parsed.data, {
    mode: "mobile",
    providerData: { city: "London" },
    actions: { buy: (ctx) => void ctx.nodeId },
  });
  // @ts-expect-error editor controls are unavailable on a published page
  renderer.renderPage(parsed.data, { onSave: () => {} });

  const unknown = { ...runtime.createBlock("hero"), type: "oops" as const };

  // @ts-expect-error wrong block type
  renderer.renderPage({ ...parsed.data, blocks: [unknown] });
}
