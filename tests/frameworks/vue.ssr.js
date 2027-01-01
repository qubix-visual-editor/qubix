import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";

import { createRendererFromCatalog } from "@qubix-editor/vue/renderer";
import { builtInCatalog, createQubix } from "@qubix-editor/vue/runtime";

import { checkPage } from "./ssr.js";

const runtime = createQubix({ catalog: builtInCatalog });

await checkPage(runtime, (config) => renderToString(createSSRApp(runtime.Page, { config })));

const renderer = createRendererFromCatalog({ catalog: builtInCatalog });

await checkPage(runtime, (config) => renderToString(renderer.renderPage(config)));
