import { readFile, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { build } from "vite";

const outDir = "node_modules/.tmp/landing-ssr";

await build({
  logLevel: "warn",
  build: { ssr: "src/App.tsx", outDir, copyPublicDir: false, cssMinify: false },
});

const { default: App } = await import(`../${outDir}/App.js`);
const markup = renderToString(createElement(App));
const template = await readFile("dist/index.html", "utf8");
const root = '<div id="root"></div>';

if (!template.includes(root) || !markup.includes("<h1")) {
  throw new Error("Cannot prerender the landing page. Check the HTML root and page configuration.");
}

await writeFile(
  "dist/index.html",
  template.replace(root, () => `<div id="root">${markup}</div>`),
);
