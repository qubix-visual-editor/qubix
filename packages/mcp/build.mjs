import { build } from "esbuild";
import { chmod } from "node:fs/promises";
import { readFile } from "node:fs/promises";

const pkg = JSON.parse(await readFile("package.json", "utf8"));

await build({
  entryPoints: ["src/index.ts"],
  outfile: "dist/index.js",
  bundle: true,
  define: { __QUBIX_MCP_VERSION__: JSON.stringify(pkg.version) },
  format: "esm",
  platform: "node",
  target: "node22",
  tsconfig: "tsconfig.json",
  external: Object.keys(pkg.dependencies),
  banner: { js: "#!/usr/bin/env node" },
});
await chmod("dist/index.js", 0o755);
