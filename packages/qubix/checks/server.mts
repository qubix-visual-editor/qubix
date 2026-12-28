import { createEditorCore } from "@qubix-editor/editor/core";
import {
  coreQubixNodesCatalog,
  withCatalogProps,
  defineBlock,
  defineCatalog,
  mergeQubixNodeCatalogs,
} from "@qubix-editor/editor/catalog";
import { field, createSchemaFromFields } from "@qubix-editor/editor/schema";
import * as z from "zod/mini";

const image = field.custom({ schema: z.string(), label: "Image", default: "" });
const itemSchema = createSchemaFromFields({ image });
export const heroes = defineCatalog([
  defineBlock({
    type: "hero",
    name: "Hero",
    props: {
      image,
      background: field.unwrapObject({ label: "Background", itemSchema }),
      slides: field.list({ label: "Slides", itemSchema }),
    },
  }),
]);
const basic = withCatalogProps(coreQubixNodesCatalog, {
  text: { variant: field.text({ label: "Variant", default: "body" }) },
});
const catalog = mergeQubixNodeCatalogs(basic, heroes);
const core = createEditorCore({ catalog, config: { blocks: [] } });
core.insert("text", { text: "Hello", variant: "heading" });
// @ts-expect-error variant is a string
core.insert("text", { variant: 123 });
// @ts-expect-error variant only belongs to text
core.insert("box", { variant: "heading" });
