import assert from "node:assert/strict";

export async function checkPage(runtime, render) {
  const box = runtime.createBlock("box");
  const text = runtime.createBlock("text");
  const rich = runtime.createBlock("richText");

  text.props.text = "Server page";
  rich.props.content = "<p><strong>Published HTML</strong></p>";
  box.children = [text, rich];

  const parsed = runtime.validateConfig({ blocks: [box] });

  if (!parsed.success) throw parsed.error;

  const html = await render(parsed.data);

  assert.match(html, /Server page/);
  assert.match(html, /<strong>Published HTML<\/strong>/);
  assert.doesNotMatch(html, /data-qubix-launcher|<qubix-editor|data-qubix-embedded-ui|ProseMirror/);
}
