import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { setTimeout } from "node:timers/promises";
import { integrity, publishAll, read } from "./release.mjs";

const registry = "https://registry.npmjs.org/";
assert.equal(process.env.GITHUB_ACTIONS, "true");
const manifest = read("release/manifest.json");
await publishAll(manifest, process.env, {
  digest: integrity,
  async lookup(name) {
    const response = await fetch(registry + name.replace("/", "%2f"), {
      signal: AbortSignal.timeout(15000),
      redirect: "error",
      headers: { "cache-control": "no-cache" },
    });
    // Unknown names need a separate first-publish/access check.
    assert(response.ok, name + " registry lookup failed: " + response.status);
    return response.json();
  },
  send(file) {
    execFileSync(
      "npm",
      [
        "publish",
        file,
        "--ignore-scripts",
        "--access=public",
        "--tag=latest",
        "--registry=" + registry,
      ],
      { stdio: "inherit" },
    );
  },
  wait: setTimeout,
});
