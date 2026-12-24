import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = join(root, "../..");
const assets = join(root, "assets");

const logoSvg = join(assets, "logo.svg");
const ogSvg = join(assets, "og.svg");

const logoTargets = [
  join(repoRoot, "apps/website/public/favicon.svg"),
  join(repoRoot, "apps/docs/public/logo.svg"),
  join(repoRoot, "apps/sandbox/public/favicon.svg"),
];

const ogTargets = [
  join(repoRoot, "apps/website/public/og.png"),
  join(repoRoot, "apps/docs/public/og.png"),
];

for (const target of logoTargets) {
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(logoSvg, target);
  console.log("copied logo →", target.replace(repoRoot + "/", ""));
}

const svg = readFileSync(ogSvg);
const resvg = new Resvg(svg, {
  fitTo: { mode: "width", value: 1536 },
});
const png = resvg.render().asPng();

for (const target of ogTargets) {
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, png);
  console.log("wrote og →", target.replace(repoRoot + "/", ""));
}
