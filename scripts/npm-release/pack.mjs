import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { enabled, identity, integrity, nameOf, packages, read, write } from "./release.mjs";

const run = identity(process.env);
assert.equal(process.env.GITHUB_RUN_ATTEMPT, "1");
const dir = resolve("release");
mkdirSync(dir);
const archives = {};
for (const [key, folder] of Object.entries(packages)) {
  const cwd = "packages/" + folder;
  const pkg = read(cwd + "/package.json");
  const [pack] = JSON.parse(
    execFileSync("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", dir], {
      cwd,
      encoding: "utf8",
    }),
  );
  assert.equal(pack.name, nameOf(key));
  assert.equal(pack.version, run.version);
  assert.equal(pack.filename, "qubix-editor-" + key + "-" + run.version + ".tgz");
  const files = new Set(pack.files.map((file) => file.path));
  for (const path of files) {
    assert(/^(dist\/|package\.json$|README\.md$|LICENSE$)/.test(path), path);
    assert(!/(^|\/)(\.env|\.npmrc|.*\.(key|pem)$|.*\.test\.)/.test(path), path);
  }
  function check(target) {
    if (typeof target === "string")
      assert(files.has(target.replace(/^\.\//, "")), key + " missing " + target);
    else Object.values(target ?? {}).forEach(check);
  }
  check(["LICENSE", "README.md", pkg.main, pkg.module, pkg.types, pkg.exports, pkg.bin]);
  for (const [name, range] of Object.entries({
    ...pkg.dependencies,
    ...pkg.optionalDependencies,
    ...pkg.peerDependencies,
  })) {
    assert(!/^(file|link|workspace):|^\.?\.?\//.test(range), range);
    if (name.startsWith("@qubix-editor/"))
      assert(Object.keys(packages).map(nameOf).includes(name), name);
  }
  for (const [name, range] of Object.entries(pkg.dependencies ?? {}))
    if (name.startsWith("@qubix-editor/")) assert.equal(range, run.version, name);
  archives[key] = integrity(dir + "/" + pack.filename);
  assert.equal(archives[key], pack.integrity);
  console.log(pack.id, pack.filename, pack.size, "bytes");
}
write(dir + "/manifest.json", { ...run, publish: enabled(process.env), archives });
