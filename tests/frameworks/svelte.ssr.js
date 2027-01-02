import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";

import { render } from "svelte/server";

import { createRendererFromCatalog } from "@qubix-editor/svelte/renderer";
import { createQubix, builtInCatalog } from "@qubix-editor/svelte/runtime";

import Hero from "./Hero.svelte";
import { published } from "./published.js";
import { checkPage } from "./ssr.js";

const runtime = createQubix({ catalog: builtInCatalog });
const renderer = createRendererFromCatalog({ catalog: builtInCatalog });

const html = ({ component, props }) => render(component, { props }).body;

await checkPage(runtime, (config) => render(runtime.Page, { props: { config } }).body);
await checkPage(runtime, (config) => html(renderer.renderPage(config)));
writeFileSync("published.html", html(published));

const nestedRuntime = createQubix({
  catalog: builtInCatalog.map((item) =>
    item.type === "box" ? { ...item, component: Hero } : item,
  ),
});
const parent = nestedRuntime.createBlock("box");
const child = nestedRuntime.createBlock("richText");

child.props.content = "<p>Safe text</p><script>window.compromised = true</script>";
parent.children = [child];

const nestedHtml = render(nestedRuntime.Page, {
  props: { config: { blocks: [parent], modals: {} } },
}).body;

assert.match(nestedHtml, /data-child-count="1"/);
assert.match(nestedHtml, /Safe text/);
assert.doesNotMatch(nestedHtml, /window\.compromised|<script/);
