import { createElement } from "react";
import { renderToString } from "react-dom/server";

import {
  builtInCatalog,
  createQubix,
  createRendererFromCatalog,
} from "@qubix-editor/react/runtime";

import { checkPage } from "./ssr.js";

const runtime = createQubix({ catalog: builtInCatalog });

await checkPage(runtime, (config) => renderToString(createElement(runtime.Page, { config })));

const renderer = createRendererFromCatalog({ catalog: builtInCatalog });

await checkPage(runtime, (config) => {
  const result = renderer.validateConfig(config);

  if (!result.success) throw result.error;

  return renderToString(renderer.renderPage(result.data));
});
