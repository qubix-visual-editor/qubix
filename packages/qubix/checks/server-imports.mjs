import assert from "node:assert/strict";
import { createRequire, register } from "node:module";

register("./server-loader.mjs", import.meta.url);
const require = createRequire(import.meta.url);
const entries = ["core", "schema", "catalog"].map((name) => "@qubix-editor/editor/" + name);

for (const load of [(specifier) => import(specifier), require]) {
  const [core, schema, catalog] = await Promise.all(entries.map((specifier) => load(specifier)));
  const definitions = catalog.withCatalogProps(catalog.coreQubixNodesCatalog, {
    text: { variant: schema.field.text({ label: "Variant", default: "body" }) },
  });
  const editor = core.createEditorCore({ catalog: definitions, config: { blocks: [] } });
  const text = editor.insert("text", { text: "Hello" });
  assert.equal(text.props.variant, "body");
  assert.equal(editor.update(text.id, { variant: 123 }).error.code, "invalid");
  assert.equal(editor.getConfig().blocks[0].props.variant, "body");
  assert.equal(editor.undo(), true);
  assert.equal(editor.redo(), true);
  editor.dispose();
}

for (const file of Object.keys(require.cache)) {
  assert.doesNotMatch(file, /[/\\](react|react-dom|lucide-react|@heroui|@tiptap)[/\\]|\.s?css$/);
}
