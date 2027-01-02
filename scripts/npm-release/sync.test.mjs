import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { nameOf, packages } from "./release.mjs";
import { syncVersions } from "./sync.mjs";

async function fixture() {
  const root = await mkdtemp(join(tmpdir(), "qubix-version-sync-"));
  for (const [key, folder] of Object.entries(packages)) {
    const sourcePath = join(process.cwd(), "packages", folder, "package.json");
    const packagePath = join(root, "packages", folder, "package.json");
    await mkdir(join(root, "packages", folder), { recursive: true });
    const pkg = JSON.parse(await readFile(sourcePath, "utf8"));
    pkg.version = "1.0.0";
    for (const deps of [pkg.dependencies, pkg.devDependencies])
      for (const internal of Object.keys(packages).map(nameOf))
        if (Object.hasOwn(deps ?? {}, internal)) deps[internal] = "1.0.0";
    await writeFile(packagePath, JSON.stringify(pkg, null, 2) + "\n");
  }
  return root;
}

async function readPackage(root, folder) {
  return JSON.parse(await readFile(join(root, "packages", folder, "package.json"), "utf8"));
}

test("syncs package and internal dependency versions from the release", async () => {
  const root = await fixture();
  try {
    const changed = await syncVersions(root, "1.2.0");
    assert.equal(changed.length, Object.keys(packages).length);
    for (const folder of Object.values(packages)) {
      const pkg = await readPackage(root, folder);
      assert.equal(pkg.version, "1.2.0");
      for (const deps of [pkg.dependencies, pkg.devDependencies])
        for (const [name, version] of Object.entries(deps ?? {}))
          if (Object.keys(packages).map(nameOf).includes(name))
            assert.equal(version, "1.2.0", `${pkg.name} dependency ${name}`);
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("same version is idempotent and reports no changed manifests", async () => {
  const root = await fixture();
  try {
    assert.deepEqual(await syncVersions(root, "1.0.0"), []);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("rejects invalid versions without changing manifests", async () => {
  const root = await fixture();
  try {
    const before = await readFile(join(root, "packages", "core", "package.json"), "utf8");
    await assert.rejects(syncVersions(root, "1.2.0-beta.1"));
    await assert.rejects(syncVersions(root, "01.2.0"));
    assert.equal(await readFile(join(root, "packages", "core", "package.json"), "utf8"), before);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("rejects a downgrade without changing manifests", async () => {
  const root = await fixture();
  try {
    const firstPath = join(root, "packages", packages[Object.keys(packages)[0]], "package.json");
    const firstBefore = await readFile(firstPath, "utf8");
    const corePath = join(root, "packages", "core", "package.json");
    const core = await readPackage(root, "core");
    core.version = "1.2.0";
    await writeFile(corePath, JSON.stringify(core, null, 2) + "\n");
    await assert.rejects(syncVersions(root, "1.1.0"), /downgrade/i);
    assert.equal(await readFile(firstPath, "utf8"), firstBefore);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
