import { mkdirSync, writeFileSync, copyFileSync, readFileSync } from "node:fs";

const root = "@qubix-editor/editor";

for (const key of Object.keys(JSON.parse(readFileSync("package.json")).exports)) {
  const path = key.slice(2);

  if (path.endsWith(".scss")) {
    mkdirSync("dist/integration", { recursive: true });
    copyFileSync(new URL(import.meta.resolve(root + "/" + path)), "dist/" + path);

    continue;
  }

  mkdirSync("dist", { recursive: true });

  const src = JSON.stringify(root + "/" + path);

  for (const ext of ["js", "d.ts"])
    writeFileSync("dist/" + path + "." + ext, "export * from " + src + ";\n");
  writeFileSync("dist/" + path + ".cjs", "module.exports = require(" + src + ");\n");
}
