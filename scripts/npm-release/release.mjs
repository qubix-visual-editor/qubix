import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const packages = {
  locale: "locale",
  editor: "qubix",
  core: "core",
  overlay: "overlay",
  react: "react",
  vue: "vue",
  svelte: "svelte",
  angular: "angular",
  cli: "cli",
  mcp: "mcp",
};
export const nameOf = (key) => "@qubix-editor/" + key;
export const read = (path) => JSON.parse(readFileSync(path, "utf8"));
export const write = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + "\n");
export const integrity = (path) =>
  "sha512-" + createHash("sha512").update(readFileSync(path)).digest("base64");

export function parts(version) {
  assert.match(version, /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/);
  const numbers = version.split(".").map(Number);
  assert(numbers.every(Number.isSafeInteger));
  return numbers;
}

export function identity(env) {
  const { GITHUB_EVENT_NAME: event, GITHUB_REF: ref, GITHUB_SHA: sha, GITHUB_RUN_ID: run } = env;
  assert(event === "workflow_dispatch" || event === "push");
  assert(sha && run && ref);
  if (event === "push")
    assert(ref.startsWith("refs/tags/v") && env.CREATED === "true" && env.DELETED === "false");
  const version = event === "push" ? ref.slice("refs/tags/v".length) : env.INPUT_VERSION;
  parts(version);
  return { event, ref, sha, run, version };
}

export function enabled(env) {
  return env.GITHUB_EVENT_NAME === "push" && env.NPM_PUBLISH_ENABLED === "true";
}

export function prepare(version, root = ".", checkVersion = () => {}) {
  parts(version);
  const updates = new Map();
  for (const [key, folder] of Object.entries(packages)) {
    const path = "packages/" + folder + "/package.json";
    const pkg = read(join(root, path));
    assert.equal(pkg.name, nameOf(key));
    assert(!pkg.private && pkg.publishConfig?.access === "public");
    checkVersion(pkg.version);
    const before = JSON.stringify(pkg);
    pkg.version = version;
    for (const deps of [pkg.dependencies, pkg.devDependencies]) {
      for (const internal of Object.keys(packages).map(nameOf))
        if (Object.hasOwn(deps ?? {}, internal)) deps[internal] = version;
    }
    if (JSON.stringify(pkg) !== before) updates.set(path, pkg);
  }
  for (const [path, pkg] of updates) write(join(root, path), pkg);
  return [...updates.keys()];
}

export function verifyRun(manifest, env) {
  const { archives, publish, ...saved } = manifest;
  assert.deepEqual(saved, identity(env));
  assert.deepEqual(Object.keys(archives), Object.keys(packages));
  return publish === true && enabled(env);
}

export function inspect(metadata, name, version, expected) {
  assert.equal(metadata.name, name);
  const versions = metadata.versions;
  assert(versions && typeof versions === "object" && !Array.isArray(versions));
  const latest = metadata["dist-tags"]?.latest;
  assert.equal(typeof latest, "string", name + " missing latest");
  const target = parts(version);
  const diff = parts(latest)
    .map((value, i) => value - target[i])
    .find((n) => n !== 0);
  assert(!diff || diff < 0, name + " would downgrade latest");
  assert(latest !== version || Object.hasOwn(versions, version), name + " inconsistent latest");
  if (!Object.hasOwn(versions, version)) return false;
  assert.equal(versions[version].dist.integrity, expected, name + " integrity mismatch");
  assert.equal(latest, version, name + " latest does not match release");
  return true;
}

export async function publishAll(manifest, env, { digest, lookup, send, wait }) {
  if (!verifyRun(manifest, env)) return;
  const { archives, version } = manifest;
  const pending = [];
  for (const key of Object.keys(packages)) {
    const name = nameOf(key);
    // npm treats an unprefixed owner/name as a GitHub repository.
    const file = "./release/qubix-editor-" + key + "-" + version + ".tgz";
    assert.equal(digest(file), archives[key], name + " archive changed");
    const matches = async () => inspect(await lookup(name), name, version, archives[key]);
    if (await matches()) console.log(name, version, "already verified");
    else pending.push({ name, file, matches });
  }
  for (const { name, file, matches } of pending) {
    await send(file);
    const pollIntervalMs = 10_000;
    const maxWaitMs = 120_000;
    for (let waited = 0; !(await matches()); waited += pollIntervalMs) {
      assert(waited < maxWaitMs, name + " missing after upload");
      await wait(pollIntervalMs);
    }
    console.log(name, version, "published and verified");
  }
}
